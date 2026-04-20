"use client";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { X, CheckCircle } from "lucide-react";

export default function Cart() {
  const { items, updateQty, removeItem, clearCart, isOpen, setIsOpen } = useCart();
  const { user } = useAuth();
  const [success, setSuccess] = useState(false);

  function handleCheckout() {
    if (!user) {
      alert("Please Sign In first to checkout.");
      window.location.href = "/auth/sign-in";
      return;
    }
    setSuccess(true);
    clearCart();
    setTimeout(() => {
      setSuccess(false);
      setIsOpen(false);
    }, 3000);
  }

  if (!isOpen) return null;

  return (
    <>
      <div className="cart-overlay" onClick={() => setIsOpen(false)} />
      <div className="cart-sidebar">
        <div className="cart-header">
          <h2>Cart ({items.length})</h2>
          <button className="cart-close" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="cart-items">
          {success && (
            <div className="cart-success">
              <CheckCircle size={48} color="#10b981" />
              <h3>Order Confirmed!</h3>
              <p>Thank you for shopping at Bloom Shop.</p>
            </div>
          )}
          {!success && items.length === 0 && (
            <p className="cart-empty">Your cart is empty</p>
          )}
          {!success && items.map((item) => (
            <div key={item.id} className="cart-item">
              <img
                className="cart-item-img"
                src={item.image}
                alt={item.name}
              />
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-sci">{item.scientific}</div>
                <div className="cart-item-actions">
                  <button
                    className="cart-qty-btn"
                    onClick={() => updateQty(item.id, -1)}
                  >
                    −
                  </button>
                  <span className="cart-qty">{item.qty}</span>
                  <button
                    className="cart-qty-btn"
                    onClick={() => updateQty(item.id, 1)}
                  >
                    +
                  </button>
                  <button
                    className="cart-remove"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {!success && items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total items</span>
              <span>{items.reduce((s, i) => s + i.qty, 0)}</span>
            </div>
            <button className="cart-checkout-btn" onClick={handleCheckout}>Checkout</button>
          </div>
        )}
      </div>
    </>
  );
}
