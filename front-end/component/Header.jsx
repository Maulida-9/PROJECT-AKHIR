import React from "react";

const Header = ({
  currentPage,
  onNavigate,
  cartCount,
  wishlistCount,
  onOpenMiniCart,
}) => {
  const linkBase =
    "text-xs tracking-[0.25em] uppercase cursor-pointer hover:opacity-70";

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Left: logo */}
        <div
          className="text-xl font-semibold tracking-[0.35em] cursor-pointer"
          onClick={() => onNavigate("home")}
        >
          HOLLAWEAR
        </div>

        {/* Right: navigation */}
        <div className="flex items-center gap-8 text-gray-700">

          {/* Admin */}
          <button
            className={`${linkBase} ${
              currentPage === "admin" ? "opacity-100" : "opacity-70"
            }`}
            onClick={() => onNavigate("admin")}
          >
            <span>👤</span>
          </button>

          {/* Wishlist */}
          <button
            className="relative flex items-center gap-1 text-sm hover:opacity-80"
            onClick={() => onNavigate("wishlist")}
          >
            <span>♡</span>
            <span className="text-xs">Wishlist</span>
            {wishlistCount > 0 && (
              <span className="ml-1 text-[11px] px-1.5 py-0.5 rounded-full bg-black text-white">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            className="relative flex items-center gap-1 text-sm hover:opacity-80"
            onClick={onOpenMiniCart}
          >
            <span>🛒</span>
            <span className="text-xs">Cart</span>
            {cartCount > 0 && (
              <span className="ml-1 text-[11px] px-1.5 py-0.5 rounded-full bg-black text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
