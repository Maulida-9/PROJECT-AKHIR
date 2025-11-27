import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CartPage = ({ onShowToast, onCountsChange }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCart = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`);
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Gagal mengambil cart:", err);
      onShowToast?.("Gagal memuat keranjang", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const removeItem = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus item");
      onShowToast?.("Item dihapus dari keranjang");
      await loadCart();
      await onCountsChange?.();
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa menghapus item", "error");
    }
  };

  // ➕➖ update qty
  const changeQuantity = async (item, delta) => {
    const newQty = (item.quantity || 1) + delta;
    if (newQty <= 0) {
      // kalau setelah dikurangi jadi 0, langsung hapus item
      return removeItem(item.id);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.product_id,
          quantity: delta, // backend: quantity = quantity + delta
        }),
      });
      if (!res.ok) throw new Error("Gagal mengubah quantity");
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
    <div className="max-w-6xl mx-auto px-6">
      <h1 className="text-2xl font-semibold mb-4">Keranjang</h1>

      {loading && <p className="text-sm text-gray-500">Memuat...</p>}

      {!loading && items.length === 0 && (
        <p className="text-sm text-gray-500">
          Keranjangmu masih kosong. Yuk belanja di halaman utama.
        </p>
      )}

      {!loading && items.length > 0 && (
        <>
          <div className="space-y-3 mb-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-4"
              >
                <div className="w-20 h-24 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between gap-1">
                  <div>
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-gray-600">
                      Rp {item.price?.toLocaleString("id-ID")}
                    </p>
                  </div>

                  {/* control qty */}
                  <div className="mt-1 flex items-center gap-3">
                    <div className="flex items-center border border-gray-300 rounded-full overflow-hidden">
                      <button
                        onClick={() => changeQuantity(item, -1)}
                        className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100"
                      >
                        −
                      </button>
                      <span className="w-10 text-center text-sm">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => changeQuantity(item, +1)}
                        className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs text-gray-500">
                      Subtotal: Rp{" "}
                      {(
                        (item.price || 0) * (item.quantity || 1)
                      ).toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  className="text-xs px-4 py-1.5 border border-gray-400 rounded-full hover:bg-gray-900 hover:text-white transition"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <div className="bg-white border border-gray-200 rounded-2xl px-5 py-3 text-sm">
              <p className="font-medium">
                Total: Rp {total.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;
