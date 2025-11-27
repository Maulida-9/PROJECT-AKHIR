import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const WishlistPage = ({
  onShowToast,
  onCountsChange,
  onOpenProductDetail,
}) => {
  const [items, setItems] = useState([]);

  const loadWishlist = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/wishlist`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error(err);
      onShowToast?.("Gagal memuat wishlist", "error");
    }
  };

  const removeWishlist = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/wishlist/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();

      onShowToast?.("Dihapus dari wishlist");
      await loadWishlist();
      await onCountsChange?.();
    } catch (err) {
      console.error(err);
      onShowToast?.("Gagal menghapus", "error");
    }
  };

  const addToCart = async (product) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.product_id, quantity: 1 }),
      });
      if (!res.ok) throw new Error();

      onShowToast?.("Ditambahkan ke keranjang");
      await onCountsChange?.();
    } catch {
      onShowToast?.("Gagal menambah ke keranjang", "error");
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-xl font-semibold tracking-wide">Wishlist Kamu</h1>

      {items.length === 0 && (
        <p className="text-gray-500 text-sm">Belum ada produk di wishlist.</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="group bg-white border border-gray-200 rounded-2xl p-3 transform transition hover:-translate-y-1 hover:shadow-xl"
          >
            {/* IMAGE */}
            <div
              className="w-full h-56 rounded-xl overflow-hidden bg-gray-100 cursor-pointer"
              onClick={() => onOpenProductDetail(item.product_id)}
            >
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-105 transition"
              />
            </div>

            {/* TITLE */}
            <div className="mt-3">
              <p className="text-sm font-semibold line-clamp-2">{item.name}</p>
              <p className="text-xs text-gray-600 mt-1">
                Rp {item.price?.toLocaleString("id-ID")}
              </p>
            </div>

            {/* BUTTONS */}
            <div className="flex justify-between items-center mt-3 text-[11px]">
              <button
                onClick={() => addToCart(item)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-gray-900 font-medium tracking-wide hover:bg-gray-900 hover:text-white transition"
              >
                <span className="text-base leading-none">➕</span>
                Keranjang
              </button>

              <button
                onClick={() => removeWishlist(item.id)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-red-500 text-red-600 hover:bg-red-50 transition"
              >
                <span className="text-sm text-red-600">🗑</span>
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WishlistPage;
