import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const MiniCart = ({ isOpen, onClose, onNavigateToCart, onShowToast, onCountsChange }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCart = async () => {
    if (!isOpen) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`);
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Gagal mengambil mini cart:", err);
      onShowToast?.("Gagal memuat keranjang", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [isOpen]);

  const removeItem = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus item");
      await loadCart();
      await onCountsChange?.();
      onShowToast?.("Item dihapus dari keranjang");
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa menghapus item", "error");
    }
  };

  const changeQuantity = async (item, delta) => {
    const newQty = (item.quantity || 1) + delta;
    if (newQty <= 0) {
      return removeItem(item.id);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.product_id,
          quantity: delta,
        }),
      });
      if (!res.ok) throw new Error("Gagal mengubah qty");
      await loadCart();
      await onCountsChange?.();
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa mengubah jumlah", "error");
    }
  };

  const total = items.reduce(
    (sum, it) => sum + (it.price || 0) * (it.quantity || 1),
    0
  );

  return (
    <div
      className={`fixed inset-0 z-40 transition ${
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* overlay */}
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      {/* panel kanan */}
      <div
        className={`absolute right-0 top-0 h-full w-full sm:w-96 bg-white shadow-xl border-l border-gray-200
        transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-sm font-semibold tracking-[0.2em] uppercase">
            Keranjang
          </h2>
          <button
            className="text-xs text-gray-500 hover:text-black"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="h-[calc(100%-148px)] overflow-y-auto px-4 py-3 space-y-3">
          {loading && (
            <p className="text-xs text-gray-500">Memuat keranjang...</p>
          )}

          {!loading && items.length === 0 && (
            <p className="text-xs text-gray-500">
              Keranjangmu masih kosong. Yuk tambahkan produk.
            </p>
          )}

          {!loading &&
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 items-center border border-gray-200 rounded-2xl p-2"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  <p className="text-xs font-semibold line-clamp-2">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-gray-600">
                    Rp {item.price?.toLocaleString("id-ID")}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center border border-gray-300 rounded-full overflow-hidden">
                      <button
                        onClick={() => changeQuantity(item, -1)}
                        className="w-6 h-6 flex items-center justify-center text-sm hover:bg-gray-100"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => changeQuantity(item, +1)}
                        className="w-6 h-6 flex items-center justify-center text-sm hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-[11px] text-gray-500 hover:text-red-500"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>

        <div className="border-t px-5 py-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Total</span>
            <span className="font-semibold">
              Rp {total.toLocaleString("id-ID")}
            </span>
          </div>
          <button
            onClick={onNavigateToCart}
            className="w-full text-xs uppercase tracking-[0.2em] rounded-full border border-gray-900 py-2 hover:bg-gray-900 hover:text-white transition"
          >
            Lihat Keranjang Lengkap
          </button>
        </div>
      </div>
    </div>
  );
};

export default MiniCart;
