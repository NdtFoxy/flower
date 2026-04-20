"use client";
import { useState, useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";
import ProductModal from "./ProductModal";
import GlassCanvas from "./GlassCanvas";

export default function FlowerGrid() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState({});
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [currentQuery, setCurrentQuery] = useState("rose");
  const { addItem } = useCart();
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = 1;
  }, []);

  async function fetchPlants(query, p = 1) {
    const q = query || "flower";
    const cacheKey = `plants_${q}_${p}`;
    
    // Check cache first to save API quota
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const data = JSON.parse(cached);
      setPlants(data.withImages);
      setLastPage(data.lastPage);
      setPage(data.page);
      setCurrentQuery(q);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/flowers?q=${encodeURIComponent(q)}&page=${p}`);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        setPlants([]);
      } else {
        // filter out plants without images or with premium upgrade placeholder
        let withImages = (data.data || []).filter((p) => {
          const img = p.default_image?.medium_url || p.default_image?.regular_url || p.default_image?.small_url;
          return img && !img.includes("upgrade_access");
        });

        const result = {
          withImages,
          lastPage: data.last_page || 1,
          page: data.current_page || p,
        };

        // Save to cache
        sessionStorage.setItem(cacheKey, JSON.stringify(result));

        setPlants(result.withImages);
        setLastPage(result.lastPage);
        setPage(result.page);
        setCurrentQuery(q);
      }
    } catch (err) {
      setError("Failed to load flowers");
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchPlants("", 1);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    fetchPlants(search || "flower", 1);
  }

  function goToPage(p) {
    if (p < 1 || p > lastPage) return;
    fetchPlants(currentQuery, p);
    // scroll to grid
    document.getElementById("flowers")?.scrollIntoView({ behavior: "smooth" });
  }

  function getImage(plant) {
    return (
      plant.default_image?.medium_url ||
      plant.default_image?.regular_url ||
      plant.default_image?.small_url ||
      "/images/hero-bg.png"
    );
  }

  function getQty(id) {
    return quantities[id] || 1;
  }

  function setQty(id, val) {
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, val) }));
  }

  function handleQuickAdd(e, plant) {
    e.stopPropagation();
    const qty = getQty(plant.id);
    for (let i = 0; i < qty; i++) {
      addItem({
        id: plant.id,
        name: plant.common_name,
        scientific: plant.scientific_name?.[0] || "",
        image: getImage(plant),
      });
    }
    setQuantities((prev) => ({ ...prev, [plant.id]: 1 }));
  }

  return (
    <>
      <section className="hero">
        <video
          ref={videoRef}
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/video/video.mp4" type="video/mp4" />
        </video>
        <GlassCanvas />
        <div className="hero-content">
          <h1>Fresh Flowers Delivered</h1>
          <p>Browse our collection of beautiful plants and flowers</p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search flowers... (rose, lily, tulip)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </div>
      </section>

      <section id="flowers" className="products-section">
        <h2>Our Flowers</h2>

        {loading && <p className="loading">Loading flowers...</p>}
        {error && <p className="error-msg">{error}</p>}
        {!loading && !error && plants.length === 0 && (
          <p className="loading" style={{ color: "#666" }}>
            No flowers with free photos available on this page. Please check the next page.
          </p>
        )}

        <div className="products-grid">
          {plants.map((plant) => (
            <div
              key={plant.id}
              className="product-card"
              onClick={() => setSelected(plant)}
            >
              <img
                className="product-card-img"
                src={getImage(plant)}
                alt={plant.common_name}
                onError={(e) => {
                  e.target.src = "/images/hero-bg.png";
                }}
              />
              <div className="product-card-body">
                <div className="product-card-name">{plant.common_name}</div>
                <div className="product-card-sci">
                  {plant.scientific_name?.[0]}
                </div>
                <div className="product-card-footer">
                  {plant.cycle && (
                    <span className="product-card-cycle">{plant.cycle}</span>
                  )}
                  <div className="product-card-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="qty-btn"
                      onClick={() => setQty(plant.id, getQty(plant.id) - 1)}
                    >
                      −
                    </button>
                    <span className="qty-display">{getQty(plant.id)}</span>
                    <button
                      className="qty-btn"
                      onClick={() => setQty(plant.id, getQty(plant.id) + 1)}
                    >
                      +
                    </button>
                    <button
                      className="product-add-btn"
                      onClick={(e) => handleQuickAdd(e, plant)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {!loading && !error && lastPage > 1 && (
          <div className="pagination">
            <button
              className="pagination-btn"
              disabled={page <= 1}
              onClick={() => goToPage(1)}
              style={{ background: "#555" }}
            >
              First
            </button>
            <button
              className="pagination-btn"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              ← Prev
            </button>
            <span className="pagination-info">
              Page {page} of {lastPage}
            </span>
            <button
              className="pagination-btn"
              disabled={page >= lastPage}
              onClick={() => goToPage(page + 1)}
            >
              Next →
            </button>
          </div>
        )}
      </section>

      {selected && (
        <ProductModal plant={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
