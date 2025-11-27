import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ProductDetailPage = ({
  productId,
  onBack,
  onShowToast,
  onCountsChange,
  onOpenDetail,
}) => {
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Ambil detail produk
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products/${productId}`);
        const data = await res.json();
        setProduct(data);

        // Ambil semua produk → filter rekomendasi
        const allRes = await fetch(`${API_BASE_URL}/api/products`);
        const all = await allRes.json();
        const filtered = all
          .filter((p) => p.id !== data.id)
          .slice(0, 3); // 3 rekomendasi
        setRelated(filtered);
      } catch (err) {
        console.error(err);
        onShowToast?.("Gagal memuat detail produk", "error");
      }
    };

    loadProduct();
  }, [productId]);

  // Load wishlist IDs
  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const wishRes = await fetch(`${API_BASE_URL}/api/wishlist`);
        if (!wishRes.ok) return;
        const wishData = await wishRes.json();

        const ids = new Set(wishData.map((w) => w.product_id));
        setWishlistIds(ids);
        setIsWishlisted(ids.has(productId));
      } catch (err) {
        console.error(err);
      }
    };
    loadWishlist();
  }, [productId]);

  // ADD TO CART
  const handleAddToCart = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      if (!res.ok) throw new Error("Gagal menambah ke keranjang");

      onShowToast?.("Ditambahkan ke keranjang");
      await onCountsChange?.();
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa menambah ke keranjang", "error");
    }
  };

  // TOGGLE WISHLIST
  const handleWishlist = async () => {
    try {
      if (isWishlisted) {
        const listRes = await fetch(`${API_BASE_URL}/api/wishlist`);
        const list = await listRes.json();
        const row = list.find((w) => w.product_id === productId);

        if (row) {
          await fetch(`${API_BASE_URL}/api/wishlist/${row.id}`, {
            method: "DELETE",
          });
        }

        setIsWishlisted(false);
        onShowToast?.("Dihapus dari wishlist");
      } else {
        await fetch(`${API_BASE_URL}/api/wishlist`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        setIsWishlisted(true);
        onShowToast?.("Ditambahkan ke wishlist");
      }

      await onCountsChange?.();
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa mengubah wishlist", "error");
    }
  };

  const formatPrice = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(num || 0);

  if (!product)
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 text-center">
        Loading...
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-0 py-8 space-y-12">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="text-sm text-gray-600 hover:text-black mb-4"
      >
        ← Kembali
      </button>

      {/* Detail Produk */}
      <div className="grid md:grid-cols-2 gap-10 bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
        {/* Foto */}
        <div className="rounded-2xl overflow-hidden bg-gray-100 h-80 md:h-[420px]">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Info Produk */}
        <div className="flex flex-col justify-between">
          <div>
            <h1 className="text-xl font-semibold">{product.name}</h1>
            <p className="text-gray-500 text-sm mt-1">{product.category}</p>
            <p className="text-2xl font-bold mt-3">{formatPrice(product.price)}</p>

            <p className="mt-6 text-sm text-gray-700 leading-relaxed">
              {product.description ||
                "Produk linen premium dengan kualitas terbaik, nyaman dipakai seharian."}
            </p>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex gap-3">
            <button
              onClick={handleAddToCart}
              className="flex-1 px-5 py-3 rounded-full border border-black text-sm font-medium hover:bg-black hover:text-white transition"
            >
              + Keranjang
            </button>

            <button
              onClick={handleWishlist}
              className={
                "px-5 py-3 rounded-full border flex items-center gap-2 text-sm font-medium transition " +
                (isWishlisted
                  ? "border-red-500 bg-red-500 text-white"
                  : "border-gray-400 text-gray-700 hover:bg-gray-100")
              }
            >
              <span className={isWishlisted ? "text-white" : "text-red-500"}>
                {isWishlisted ? "♥" : "♡"}
              </span>
              Wishlist
            </button>
          </div>
        </div>
      </div>

      {/* Kamu Mungkin Juga Suka */}
      <section>
        <h2 className="text-lg font-semibold mb-4">
          Kamu Mungkin Juga Suka
        </h2>

        {related.length === 0 ? (
          <p className="text-sm text-gray-500">Tidak ada rekomendasi.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {related.map((p) => (
              <div
                key={p.id}
                onClick={() => onOpenDetail?.(p.id)}
                className="cursor-pointer bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-lg transition"
              >
                <div className="h-48 bg-gray-100 overflow-hidden">
                  <img
                    src={p.image_url}
                    className="w-full h-full object-cover hover:scale-105 transition"
                    alt={p.name}
                  />
                </div>

                <div className="p-4 space-y-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-gray-500 text-sm">
                    {formatPrice(p.price)}
                  </p>

                  <p className="text-yellow-500 text-[10px] mt-1">★★★★★</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ProductDetailPage;
