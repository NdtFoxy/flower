"use client";
import { useState } from "react";
import { useCart } from "@/context/CartContext";

export default function ProductModal({ plant, onClose }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  if (!plant) return null;

  const img =
    plant.default_image?.medium_url ||
    plant.default_image?.regular_url ||
    "/images/hero-bg.png";

  function handleAdd() {
    for (let i = 0; i < qty; i++) {
      addItem({
        id: plant.id,
        name: plant.common_name,
        scientific: plant.scientific_name?.[0] || "",
        image: img,
      });
    }
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <img className="modal-img" src={img} alt={plant.common_name} />
        <div className="modal-body">
          <h2>{plant.common_name}</h2>
          <p className="modal-sci">
            {plant.scientific_name?.join(", ")}
          </p>

          {(() => {
            const fields = [
              { label: "Cycle", value: plant.cycle },
              { label: "Watering", value: plant.watering },
              { label: "Sunlight", value: Array.isArray(plant.sunlight) ? plant.sunlight.join(", ") : plant.sunlight },
              { label: "Other names", value: Array.isArray(plant.other_name) ? plant.other_name.slice(0, 2).join(", ") : plant.other_name },
            ].filter((f) => f.value && f.value !== "N/A");

            return fields.length > 0 ? (
              <div className="modal-info">
                {fields.map((f) => (
                  <div key={f.label} className="modal-info-item">
                    <div className="modal-info-label">{f.label}</div>
                    <div className="modal-info-value">{f.value}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "#999", fontSize: "0.85rem", marginBottom: 20 }}>
                Detailed care info not available for this species.
              </p>
            );
          })()}

          <div className="modal-actions">
            <div className="modal-qty-controls">
              <button className="qty-btn" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span className="qty-display">{qty}</span>
              <button className="qty-btn" onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button className="modal-add-btn" onClick={handleAdd}>
              Add to Cart
            </button>
            <button className="modal-close-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
