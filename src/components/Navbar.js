"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { ShoppingCart, User, LogOut } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { totalItems, setIsOpen } = useCart();
  const { user, loading, logout } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef(null);

  // close dropdown on click outside
  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleLogout() {
    setShowProfile(false);
    logout();
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="navbar-logo">
          <span>🌸</span> Bloom Shop
        </Link>

        <div className="navbar-links">
          <Link href="/">Home</Link>
          <Link href="/#flowers">Flowers</Link>
        </div>

        <div className="navbar-right">
          <button className="navbar-cart-btn" onClick={() => setIsOpen(true)}>
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="navbar-cart-badge">{totalItems}</span>
            )}
          </button>

          {loading ? null : user ? (
            <div className="profile-wrapper" ref={profileRef}>
              <button
                className="profile-btn"
                onClick={() => setShowProfile(!showProfile)}
              >
                {user.image ? (
                  <img src={user.image} alt="" className="profile-avatar" />
                ) : (
                  <div className="profile-avatar-placeholder">
                    {user.name?.[0]?.toUpperCase() || "U"}
                  </div>
                )}
              </button>

              {showProfile && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    {user.image ? (
                      <img src={user.image} alt="" className="profile-dd-avatar" />
                    ) : (
                      <div className="profile-dd-avatar-placeholder">
                        {user.name?.[0]?.toUpperCase() || "U"}
                      </div>
                    )}
                    <div>
                      <div className="profile-dd-name">{user.name}</div>
                      <div className="profile-dd-email">{user.email}</div>
                    </div>
                  </div>

                  <div className="profile-dd-info">
                    <div className="profile-dd-row">
                      <span>Joined</span>
                      <span>
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "N/A"}
                      </span>
                    </div>
                  </div>

                  <button className="profile-dd-logout" onClick={handleLogout}>
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/auth/sign-in" className="navbar-auth-btn">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
