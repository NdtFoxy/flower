"use client";
import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem("cart_items");
    if (saved) {
      setItems(JSON.parse(saved));
    }
    setInitialized(true);
  }, []);

  // Save to local storage
  useEffect(() => {
    if (initialized) {
      localStorage.setItem("cart_items", JSON.stringify(items));
    }
  }, [items, initialized]);

  function addItem(plant) {
    setItems((prev) => {
      const exists = prev.find((i) => i.id === plant.id);
      if (exists) {
        return prev.map((i) =>
          i.id === plant.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...plant, qty: 1 }];
    });
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateQty(id, delta) {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQty, clearCart, totalItems, isOpen, setIsOpen }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
