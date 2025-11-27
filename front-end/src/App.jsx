import React, { useState, useEffect } from "react";
import Header from "../component/Header.jsx";
import ProductList from "../component/ProductList.jsx";
import CartPage from "../component/CartPage.jsx";
import WishlistPage from "../component/WishlistPage.jsx";
import MiniCart from "../component/MiniCart.jsx";
import Toast from "../component/Toast.jsx";
import ProductAdminPage from "../component/ProductAdminPage.jsx";
import ProductDetailPage from "../component/ProductDetailPage.jsx";
import "./index.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function App() {
  const [page, setPage] = useState("home"); // home | cart | wishlist | admin | productDetail
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  const [toast, setToast] = useState({ message: "", type: "success" });
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);

  // ==========================
  // UPDATE COUNTS CART + WISHLIST
  // ==========================
  const refreshCounts = async () => {
    try {
      const [cartRes, wishRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/cart`),
        fetch(`${API_BASE_URL}/api/wishlist`),
      ]);

      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCartCount(cartData.length || 0);
      }

      if (wishRes.ok) {
        const wishData = await wishRes.json();
        setWishlistCount(wishData.length || 0);
      }
    } catch (err) {
      console.error("Gagal update jumlah cart/wishlist:", err);
    }
  };

  useEffect(() => {
    refreshCounts();
  }, []);

  // ==========================
  // TOAST
  // ==========================
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast({ message: "", type });
    }, 2500);
  };

  // ==========================
  // OPEN PRODUCT DETAIL PAGE
  // ==========================
  const openProductDetail = (id) => {
    setSelectedProductId(id);
    setPage("productDetail");
  };

  return (
    <div className="bg-gray-50 text-gray-900 min-h-screen">
      {/* HEADER */}
      <Header
        currentPage={page}
        onNavigate={setPage}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onOpenMiniCart={() => setIsMiniCartOpen(true)}
      />

      {/* MAIN CONTENT */}
      <main className="pt-6 pb-12">

        {/* HOME PAGE */}
        {page === "home" && (
          <ProductList
            onShowToast={showToast}
            onCountsChange={refreshCounts}
            onOpenProductDetail={openProductDetail}
          />
        )}

        {/* CART PAGE */}
        {page === "cart" && (
          <CartPage
            onShowToast={showToast}
            onCountsChange={refreshCounts}
          />
        )}

        {/* WISHLIST PAGE */}
        {page === "wishlist" && (
          <WishlistPage
            onShowToast={showToast}
            onCountsChange={refreshCounts}
            onOpenProductDetail={openProductDetail}
          />
        )}

        {/* ADMIN PAGE */}
        {page === "admin" && (
          <ProductAdminPage onShowToast={showToast} />
        )}

        {/* PRODUCT DETAIL PAGE */}
        {page === "productDetail" && selectedProductId && (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={() => setPage("home")}
            onShowToast={showToast}
            onCountsChange={refreshCounts}
            onOpenDetail={openProductDetail}
          />
        )}
      </main>

      {/* TOAST */}
      {toast.message && (
        <Toast message={toast.message} type={toast.type} />
      )}

      {/* MINI CART */}
      <MiniCart
        isOpen={isMiniCartOpen}
        onClose={() => setIsMiniCartOpen(false)}
        onNavigateToCart={() => {
          setIsMiniCartOpen(false);
          setPage("cart");
        }}
        onShowToast={showToast}
        onCountsChange={refreshCounts}
      />
    </div>
  );
}

export default App;
