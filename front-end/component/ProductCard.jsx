import React from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ProductCard = ({ product, variant }) => {
  const addToCart = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: product.id, quantity: 1 }),
      });

      if (!res.ok) throw new Error("Gagal menambahkan ke keranjang");

      alert(`✔ ${product.name} ditambahkan ke keranjang`);
    } catch (err) {
      console.error(err);
      alert("❌ Error menambahkan produk");
    }
  };

  const addToWishlist = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/wishlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: product.id }),
      });

      if (!res.ok) throw new Error("Gagal menambahkan ke wishlist");

      alert(`❤ ${product.name} disimpan ke wishlist`);
    } catch (err) {
      console.error(err);
      alert("❌ Error menyimpan produk");
    }
  };

  return (
    <div
      className="
        bg-white border border-gray-200 rounded-3xl shadow-sm p-3
        flex flex-col justify-between h-full
      "
    >
      {/* IMAGE */}
      <div className="w-full h-72 overflow-hidden rounded-xl">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* CONTENT */}
      <div className="mt-3">
        <p className="text-sm font-medium text-gray-700">{product.name}</p>
      </div>

      {/* BUTTONS */}
      <div
        className="
          flex items-center justify-between mt-4
          text-xs
        "
      >
        <button
          onClick={addToCart}
          className="
            px-3 py-1 border border-gray-800 text-gray-900 rounded-full
            hover:bg-gray-900 hover:text-white transition
          "
        >
          + Keranjang
        </button>

        <button
          onClick={addToWishlist}
          className="
            px-3 py-1 border border-gray-300 text-gray-600 rounded-full
            hover:bg-gray-200 transition
          "
        >
          ♡ Wishlist
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
