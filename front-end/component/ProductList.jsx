import React, { useEffect, useMemo, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const FILTER_OPTIONS = [
  { id: "CETAK", label: "CETAKAN / MOTIF CETAK" },
  { id: "PASTEL", label: "PASTEL" },
  { id: "FLORAL", label: "FLORAL" },
  { id: "COLOURS", label: "COLOURS" },
];

const SORT_OPTIONS = [
  { id: "popular", label: "Popular" },
  { id: "price_low", label: "Harga Terendah" },
  { id: "price_high", label: "Harga Tertinggi" },
];

const matchesFilter = (product, filterId) => {
  if (!filterId) return true;
  const name = (product.name || "").toLowerCase();
  const category = (product.category || "").toLowerCase();

  switch (filterId) {
    case "CETAK":
      return (
        category.includes("cetak") ||
        category.includes("stripe") ||
        name.includes("cetak") ||
        name.includes("stripe")
      );
    case "PASTEL":
      return category.includes("pastel") || name.includes("pastel");
    case "FLORAL":
      return (
        category.includes("floral") ||
        name.includes("floral") ||
        name.includes("flower")
      );
    case "COLOURS":
      return (
        category.includes("colour") ||
        category.includes("color") ||
        name.includes("colour") ||
        name.includes("color")
      );
    default:
      return true;
  }
};

const sortFunctions = {
  popular: (a, b) => 0,
  price_low: (a, b) => (a.price || 0) - (b.price || 0),
  price_high: (a, b) => (b.price || 0) - (a.price || 0),
};

const ProductList = ({ onShowToast, onCountsChange, onOpenProductDetail }) => {
  const [products, setProducts] = useState([]);
  const [activeFilter, setActiveFilter] = useState(null);
  const [sortBy, setSortBy] = useState("popular");
  const [topIndex, setTopIndex] = useState(0);
  const [showLinenSort, setShowLinenSort] = useState(false);

  const [wishlistIds, setWishlistIds] = useState(new Set());

  // QUICK VIEW MODAL
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const loadProducts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`);
      if (!res.ok) throw new Error("Status " + res.status);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Gagal ambil produk:", err);
      onShowToast?.("Gagal mengambil produk dari server", "error");
    }
  };

  const loadWishlistIds = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/wishlist`);
      if (!res.ok) return;
      const data = await res.json();
      const ids = new Set(data.map((d) => d.product_id));
      setWishlistIds(ids);
    } catch (err) {
      console.error("Gagal ambil wishlist:", err);
    }
  };

  useEffect(() => {
    loadProducts();
    loadWishlistIds();
  }, []);

  const processedProducts = useMemo(() => {
    let list = [...products];
    if (activeFilter) list = list.filter((p) => matchesFilter(p, activeFilter));
    list.sort(sortFunctions[sortBy] || sortFunctions.popular);
    return list;
  }, [products, activeFilter, sortBy]);

  useEffect(() => {
    setTopIndex(0);
  }, [processedProducts.length]);

  const hasProducts = processedProducts.length > 0;
  const currentTop =
    hasProducts && processedProducts[topIndex % processedProducts.length];

  const formatPrice = (price) =>
    typeof price === "number"
      ? new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
        }).format(price)
      : price || "";

  const handleAddToCart = async (product) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      if (!res.ok) throw new Error("Gagal menambah ke keranjang");
      onShowToast?.("Ditambahkan ke keranjang");
      await onCountsChange?.();
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa menambah ke keranjang", "error");
    }
  };

  const handleToggleWishlist = async (product) => {
    try {
      if (wishlistIds.has(product.id)) {
        const resList = await fetch(`${API_BASE_URL}/api/wishlist`);
        if (resList.ok) {
          const data = await resList.json();
          const row = data.find((d) => d.product_id === product.id);
          if (row) {
            await fetch(`${API_BASE_URL}/api/wishlist/${row.id}`, {
              method: "DELETE",
            });
          }
        }
        const newSet = new Set(wishlistIds);
        newSet.delete(product.id);
        setWishlistIds(newSet);
        onShowToast?.("Dihapus dari wishlist");
      } else {
        const res = await fetch(`${API_BASE_URL}/api/wishlist`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });
        if (!res.ok) throw new Error("Gagal menyimpan");
        const newSet = new Set(wishlistIds);
        newSet.add(product.id);
        setWishlistIds(newSet);
        onShowToast?.("Disimpan ke wishlist");
      }
      await onCountsChange?.();
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa mengubah wishlist", "error");
    }
  };

  // Produk yang tampil di SECTION 1 (4 item)
  const featuredProducts = (() => {
    if (processedProducts.length <= 4) return processedProducts;
    const result = [];
    for (let i = 0; i < 4; i++) {
      const idx = (featuredIndex + i) % processedProducts.length;
      result.push(processedProducts[idx]);
    }
    return result;
  })();

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.id === sortBy)?.label || "Popular";

  const openQuickView = (product) => {
    setQuickViewProduct(product);
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
  };

  const handleOpenDetail = (product) => {
    if (!product || !onOpenProductDetail) return;
    onOpenProductDetail(product.id);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-gray-900 px-4 md:px-0">
      {/* SECTION 1: Hollawear Official Store */}
      <section className="bg-white border border-gray-200 rounded-3xl shadow-sm px-6 md:px-10 py-8">
        {/* <p className="text-[11px] tracking-[0.15em] text-gray-500 uppercase">
          SHOP &gt; ALL, FASHION, CELANA PANJANG
        </p> */}

        <div className="mt-2 flex items-baseline gap-2">
          <h1 className="text-xl font-semibold tracking-wide">Hollawear</h1>
          <span className="text-xs text-gray-500">Official Store</span>
        </div>

        {/* GRID 4 PRODUK (pakai featuredProducts) */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-white border border-gray-200 rounded-3xl p-3 flex flex-col justify-between h-full
                   transform transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className="w-full h-64 rounded-2xl overflow-hidden bg-gray-100 cursor-pointer"
                onClick={() => openQuickView(product)}
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="mt-3">
                <p
                  className="text-[12px] font-medium cursor-pointer hover:underline"
                  onClick={() => handleOpenDetail(product)}
                >
                  {product.name}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px]">
                <button
                  onClick={() => handleAddToCart(product)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-gray-900 text-[11px] font-medium tracking-wide hover:bg-gray-900 hover:text-white transition"
                >
                  <span className="text-base leading-none">＋</span>
                  <span>Keranjang</span>
                </button>

                <button
                  onClick={() => handleToggleWishlist(product)}
                  className={
                    "inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-medium transition " +
                    (wishlistIds.has(product.id)
                      ? "border-gray-900 bg-gray-900 text-white"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100")
                  }
                >
                  <span className="text-sm">
                    {wishlistIds.has(product.id) ? "♥" : "♡"}
                  </span>
                  <span>Wishlist</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* NAVIGASI CHOICE */}
        <div className="mt-8 flex items-center justify-center">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gray-200 bg-gray-50">

            <button
              type="button"
              onClick={() =>
                setFeaturedIndex((prev) =>
                  processedProducts.length
                    ? (prev - 1 + processedProducts.length) %
                      processedProducts.length
                    : 0
                )
              }
              disabled={processedProducts.length === 0}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-900 text-[14px] font-semibold text-gray-900 hover:bg-gray-900 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              &lt;
            </button>

            <div className="h-4 w-px bg-gray-300" />

            <button
              type="button"
              onClick={() =>
                setFeaturedIndex((prev) =>
                  processedProducts.length
                    ? (prev + 1) % processedProducts.length
                    : 0
                )
              }
              disabled={processedProducts.length === 0}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-900 text-[14px] font-semibold text-gray-900 hover:bg-gray-900 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              &gt;
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: Linen (dua card besar) */}
      <section className="bg-white border border-gray-200 rounded-3xl shadow-sm px-6 md:px-10 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-[0.18em] uppercase">
              Linen
            </h2>
            <div className="mt-4">
              <select className="border border-gray-300 rounded-full px-4 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-gray-500">
                <option>Linen Wanita</option>
                <option>Linen Pria</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 text-[11px] uppercase tracking-[0.18em] text-gray-500 relative">
            <button
              type="button"
              onClick={() => setShowLinenSort((prev) => !prev)}
              className="underline underline-offset-4"
            >
              Urut berdasarkan +{" "}
              <span className="normal-case tracking-normal text-gray-700">
                ({currentSortLabel})
              </span>
            </button>

            {showLinenSort && (
              <div className="absolute right-0 mt-7 w-44 bg-white border border-gray-200 rounded-xl shadow-md text-[11px] normal-case tracking-normal z-10">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setShowLinenSort(false);
                    }}
                    className={
                      "w-full text-left px-3 py-2 hover:bg-gray-100 " +
                      (sortBy === opt.id ? "font-semibold" : "")
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3">
              <span>SEMUA FILTER ▾</span>
              <div className="flex items-center gap-1 text-lg leading-none">
                <span>▢▢</span>
                <span>≣</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {processedProducts.slice(0, 2).map((product) => (
            <div
              key={product.id}
              className="group rounded-2xl border border-dashed border-gray-300 bg-gray-100 overflow-hidden flex flex-col transform transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className="h-64 md:h-80 bg-gray-100 overflow-hidden cursor-pointer"
                onClick={() => openQuickView(product)}
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <p
                  className="text-sm font-semibold cursor-pointer hover:underline"
                  onClick={() => handleOpenDetail(product)}
                >
                  {product.name}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {formatPrice(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Top Destinations */}
      <section className="bg-white border border-gray-200 rounded-3xl shadow-sm px-6 md:px-10 py-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-xl md:text-2xl font-semibold">
            Top Destinations
          </h2>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden sm:inline text-gray-500">Urutkan</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-full px-3 py-1 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-gray-500"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
          {currentTop ? (
            <>
              <div className="group w-full max-w-md rounded-2xl border border-dashed border-gray-300 bg-gray-100 overflow-hidden transform transition hover:-translate-y-1 hover:shadow-xl">
                <div
                  className="aspect-[3/2] overflow-hidden cursor-pointer"
                  onClick={() => openQuickView(currentTop)}
                >
                  <img
                    src={currentTop.image_url}
                    alt={currentTop.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="px-4 py-3 flex justify-between items-center text-[11px]">
                  <button
                    onClick={() => handleAddToCart(currentTop)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-gray-900 text-[11px] font-medium tracking-wide hover:bg-gray-900 hover:text-white transition"
                  >
                    <span className="text-base leading-none">＋</span>
                    <span>Keranjang</span>
                  </button>

                  <button
                    onClick={() => handleToggleWishlist(currentTop)}
                    className={
                      "inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-medium transition " +
                      (wishlistIds.has(currentTop.id)
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-300 text-gray-700 hover:bg-gray-100")
                    }
                  >
                    <span className="text-sm">
                      {wishlistIds.has(currentTop.id) ? "♥" : "♡"}
                    </span>
                    <span>Wishlist</span>
                  </button>
                </div>
              </div>
              <p
                className="mt-3 text-sm md:text-base text-gray-800 text-center cursor-pointer hover:underline"
                onClick={() => handleOpenDetail(currentTop)}
              >
                {currentTop.name} | by _oul Collection
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-500 text-center">
              Tidak ada produk tersedia.
            </p>
          )}

          <button
            type="button"
            onClick={() =>
              setTopIndex((prev) =>
                hasProducts ? (prev + 1) % processedProducts.length : 0
              )
            }
            className="mt-6 px-6 py-2 rounded-full border border-gray-900 text-[0.7rem] tracking-[0.18em] uppercase text-gray-900 hover:bg-gray-900 hover:text-white transition"
          >
            Next Choice
          </button>
        </div>
      </section>

      {/* SECTION 4: Linen bawah + filter (FOTO ATAS, DESKRIPSI BAWAH) */}
      <section className="bg-white border border-gray-200 rounded-3xl shadow-sm px-6 md:px-10 py-10 space-y-10">
        {/* FOTO 1 & FOTO 2 BERSEBELAHAN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          {processedProducts.slice(0, 2).map((product, index) => (
            <div
              key={product.id}
              className="group rounded-2xl overflow-hidden bg-gray-100 border border-dashed border-gray-300 shadow-sm hover:shadow-xl transition cursor-pointer"
              onClick={() => handleOpenDetail(product)}
            >
              <div className="h-72 md:h-80 overflow-hidden">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="p-4 space-y-1">
                <p className="text-sm font-semibold hover:underline">
                  {product.name}
                </p>
                <p className="text-xs text-gray-600">
                  {formatPrice(product.price)}
                </p>

                <div className="pt-3 flex justify-between items-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(product);
                    }}
                    className="px-3 py-1 rounded-full border border-gray-900 text-[11px] hover:bg-gray-900 hover:text-white transition"
                  >
                    + Keranjang
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleWishlist(product);
                    }}
                    className={
                      wishlistIds.has(product.id)
                        ? "px-3 py-1 rounded-full border border-gray-900 bg-gray-900 text-white text-[11px]"
                        : "px-3 py-1 rounded-full border border-gray-300 text-gray-700 text-[11px] hover:bg-gray-100"
                    }
                  >
                    {wishlistIds.has(product.id) ? "♥ Wishlist" : "♡ Wishlist"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* DESKRIPSI BESAR (FULL WIDTH) */}
        <div className="bg-white px-2 md:px-0">
          <p className="text-sm md:text-base leading-relaxed text-gray-800 tracking-wide">
            Celana panjang linen pada dasarnya merupakan celana panjang berbahan
            linen, yakni kain berbahan serat yang memiliki ketebalan lebih
            dibandingkan kain lainnya. Koleksi linen ini sangat cocok digunakan
            untuk suasana santai maupun semi-formal. Teksturnya yang lembut dan
            jatuh memberikan kenyamanan ekstra sepanjang hari, baik untuk
            aktivitas luar ruangan maupun di dalam ruangan.
          </p>
        </div>

        {/* FILTER */}
        <div className="flex flex-wrap gap-3">
          {FILTER_OPTIONS.map((opt) => {
            const isActive = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() =>
                  setActiveFilter((prev) => (prev === opt.id ? null : opt.id))
                }
                className={
                  "text-xs md:text-sm border rounded-full px-5 py-2 transition font-medium " +
                  (isActive
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white border-gray-300 text-gray-900 hover:bg-gray-900 hover:text-white")
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* QUICK VIEW MODAL */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-3xl max-w-lg w-full mx-4 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center px-5 py-3 border-b">
              <h3 className="text-sm font-semibold tracking-[0.18em] uppercase">
                Quick View
              </h3>
              <button
                onClick={closeQuickView}
                className="text-xs text-gray-500 hover:text-black"
              >
                ✕
              </button>
            </div>

            <div className="p-5 grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden bg-gray-100 h-52 md:h-64">
                <img
                  src={quickViewProduct.image_url}
                  alt={quickViewProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between gap-3">
                <div>
                  <p
                    className="text-sm font-semibold cursor-pointer hover:underline"
                    onClick={() => {
                      handleOpenDetail(quickViewProduct);
                      closeQuickView();
                    }}
                  >
                    {quickViewProduct.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {quickViewProduct.category}
                  </p>
                  <p className="mt-2 text-sm font-semibold">
                    {formatPrice(quickViewProduct.price)}
                  </p>
                  <p className="mt-3 text-xs text-gray-600 leading-relaxed">
                    Linen pilihan dengan tekstur lembut dan jatuh, cocok untuk
                    tampilan kasual maupun semi-formal. Nyaman dipakai seharian
                    untuk aktivitas outdoor maupun indoor.
                  </p>
                </div>

                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        handleAddToCart(quickViewProduct);
                        closeQuickView();
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-4 py-2 rounded-full border border-gray-900 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-gray-900 hover:text-white transition"
                    >
                      <span className="text-base leading-none">＋</span>
                      <span>Keranjang</span>
                    </button>

                    <button
                      onClick={() => {
                        handleToggleWishlist(quickViewProduct);
                      }}
                      className={
                        "px-4 py-2 rounded-full border text-[11px] font-medium flex items-center gap-1 transition " +
                        (wishlistIds.has(quickViewProduct.id)
                          ? "border-gray-900 bg-gray-900 text-white"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100")
                      }
                    >
                      <span className="text-sm">
                        {wishlistIds.has(quickViewProduct.id) ? "♥" : "♡"}
                      </span>
                      <span>Wishlist</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      handleOpenDetail(quickViewProduct);
                      closeQuickView();
                    }}
                    className="w-full text-[11px] text-center underline underline-offset-4 text-gray-700 hover:text-black"
                  >
                    Lihat detail produk →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
