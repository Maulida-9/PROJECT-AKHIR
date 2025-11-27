import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Default image jika admin tidak mengisi URL foto
const DEFAULT_IMAGE =
  "https://image.uniqlo.com/UQ/ST3/AsianCommon/imagesgoods/473791/sub/goods_473791_sub14_3x4.jpg?width=600";

// Opsi kategori default (bisa dilengkapi)
const CATEGORY_OPTIONS = [
  { value: "Cetak / Stripe", label: "Cetak / Stripe (CETAKAN / STRIPE)" },
  { value: "Pastel", label: "Pastel" },
  { value: "Floral", label: "Floral" },
  { value: "Colours", label: "Colours" },
];

const emptyForm = {
  id: null,
  name: "",
  category: "",
  price: "",
  image_url: "",
  description: "",
};

// Helper: validasi URL gambar sederhana
const isValidImageUrl = (url) => {
  if (!url) return false;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    new URL(trimmed);
  } catch {
    return false;
  }
  return true;
};

const ProductAdminPage = ({ onShowToast }) => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [filterName, setFilterName] = useState("");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const isEditing = !!form.id;

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`);
      if (!res.ok) throw new Error("Gagal mengambil produk");
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      onShowToast?.("Gagal memuat daftar produk", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (product) => {
    setForm({
      id: product.id,
      name: product.name || "",
      category: product.category || "",
      price: product.price?.toString() || "",
      image_url: product.image_url || "",
      description: product.description || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setForm(emptyForm);
    setNewCategory("");
  };

  // helper: pecah category string menjadi array
  const parseCategories = (categoryStr) =>
    (categoryStr || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const isCategoryActive = (value) => {
    const current = parseCategories(form.category);
    return current.includes(value);
  };

  const handleCategoryToggle = (value) => {
    setForm((prev) => {
      const current = parseCategories(prev.category);
      const next = current.includes(value)
        ? current.filter((c) => c !== value)
        : [...current, value];
      return { ...prev, category: next.join(", ") };
    });
  };

  const handleAddCustomCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;

    setForm((prev) => {
      const current = parseCategories(prev.category);
      if (current.includes(trimmed)) {
        onShowToast?.("Kategori tersebut sudah ada di daftar", "error");
        return prev;
      }
      const next = [...current, trimmed];
      return { ...prev, category: next.join(", ") };
    });

    setNewCategory("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      onShowToast?.("Nama dan harga wajib diisi", "error");
      return;
    }

    if (form.name.trim().length < 5) {
      onShowToast?.("Judul minimal 5 karakter", "error");
      return;
    }

    if (Number(form.price) <= 0) {
      onShowToast?.("Harga harus lebih besar dari 0", "error");
      return;
    }

    const trimmedImage = form.image_url.trim();
    if (trimmedImage !== "" && !isValidImageUrl(trimmedImage)) {
      onShowToast?.(
        "URL foto tidak valid. Pastikan diawali http/https dan berupa link yang benar.",
        "error"
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        image_url:
          trimmedImage !== "" ? trimmedImage : DEFAULT_IMAGE,
        description: form.description,
      };

      let res;
      if (isEditing) {
        res = await fetch(`${API_BASE_URL}/api/products/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_BASE_URL}/api/products`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error("Gagal menyimpan produk");

      await loadProducts();
      setForm(emptyForm);
      setNewCategory("");
      onShowToast?.(
        isEditing
          ? "Produk berhasil diperbarui"
          : "Produk baru berhasil ditambahkan",
        "success"
      );
    } catch (err) {
      console.error(err);
      onShowToast?.("Terjadi kesalahan saat menyimpan produk", "error");
    } finally {
      setSaving(false);
    }
  };

  // buka modal konfirmasi
  const askDelete = (product) => {
    setDeleteTarget(product);
  };

  // eksekusi hapus setelah dikonfirmasi
  const performDelete = async () => {
    if (!deleteTarget) return;
    const product = deleteTarget;
    setDeleteTarget(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus");
      await loadProducts();
      if (form.id === product.id) {
        setForm(emptyForm);
        setNewCategory("");
      }
      onShowToast?.("Produk berhasil dihapus", "success");
    } catch (err) {
      console.error(err);
      onShowToast?.("Tidak bisa menghapus produk", "error");
    }
  };

  const filteredProducts = products.filter((p) => {
    const nameMatch = (p.name || "")
      .toLowerCase()
      .includes(filterName.toLowerCase());

    const categoryValue =
      filterCategory === "ALL" ? "" : filterCategory.toLowerCase();

    const categoryMatch =
      filterCategory === "ALL"
        ? true
        : (p.category || "").toLowerCase().includes(categoryValue);

    return nameMatch && categoryMatch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-0 py-6 space-y-8">
      {/* FORM */}
      <section className="bg-white border border-gray-200 rounded-3xl shadow-sm px-6 md:px-10 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold tracking-[0.18em] uppercase">
            {isEditing ? "EDIT PRODUK" : "TAMBAH PRODUK"}
          </h1>
          {isEditing && (
            <button
              onClick={handleCancelEdit}
              className="text-xs text-gray-500 hover:text-gray-800"
            >
              Batal Edit
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid md:grid-cols-2 gap-6"
        >
          <div className="space-y-4">
            {/* NAMA */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Judul / Nama Produk*
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-700"
                placeholder="Contoh: Jeno Pants - Celana Linen Stripe"
              />
            </div>

            {/* KATEGORI MULTI + CUSTOM */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Kategori (bisa lebih dari 1)
              </label>

              <div className="flex flex-wrap gap-2 mb-3">
                {CATEGORY_OPTIONS.map((opt) => {
                  const active = isCategoryActive(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleCategoryToggle(opt.value)}
                      className={
                        "px-3 py-1 rounded-full text-[11px] border transition " +
                        (active
                          ? "bg-gray-900 text-white border-gray-900"
                          : "bg-white text-gray-800 border-gray-300 hover:bg-gray-900 hover:text-white")
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-gray-700"
                  placeholder="Tambah kategori baru, misal: Linen Pria"
                />
                <button
                  type="button"
                  onClick={handleAddCustomCategory}
                  className="px-3 py-2 rounded-full border border-gray-900 text-[11px] uppercase tracking-[0.16em] hover:bg-gray-900 hover:text-white transition"
                >
                  Tambah
                </button>
              </div>

              <p className="mt-1 text-[11px] text-gray-500">
                Terpilih:{" "}
                {form.category
                  ? form.category
                  : "Belum ada. Pilih dari chip di atas atau tambah kategori baru."}
              </p>
            </div>

            {/* HARGA */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Harga (IDR)*
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-700"
                placeholder="Contoh: 249000"
              />
            </div>

            {/* URL FOTO */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                URL Foto Produk
              </label>
              <input
                type="text"
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-700"
                placeholder="https://..."
              />
              <p className="mt-1 text-[11px] text-gray-500">
                Jika dikosongkan, sistem akan memakai foto default. Jika diisi,
                pastikan URL valid (http/https).
              </p>
            </div>
          </div>

          {/* KOLOM KANAN */}
          <div className="flex flex-col gap-4">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Deskripsi Produk
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={8}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-700 resize-none"
                placeholder="Tuliskan detail bahan, kenyamanan, kesempatan penggunaan, dll."
              />
            </div>

            {/* PREVIEW + SUBMIT */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-20 h-24 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                  <img
                    src={
                      form.image_url.trim() !== ""
                        ? form.image_url
                        : DEFAULT_IMAGE
                    }
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = DEFAULT_IMAGE;
                    }}
                  />
                </div>
                <span className="text-[11px] text-gray-500">
                  Preview foto (otomatis pakai default jika kosong).
                </span>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full border border-gray-900 text-[11px] tracking-[0.18em] uppercase text-gray-900 hover:bg-gray-900 hover:text-white transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving
                  ? "MENYIMPAN..."
                  : isEditing
                  ? "SIMPAN PERUBAHAN"
                  : "TAMBAH PRODUK"}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* TABEL / LIST PRODUK */}
      <section className="bg-white border border-gray-200 rounded-3xl shadow-sm px-4 md:px-6 py-6">
        {/* Header + Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <h2 className="text-sm font-semibold tracking-[0.18em] uppercase">
            Daftar Produk
          </h2>

          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <input
              type="text"
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              placeholder="Cari nama produk..."
              className="border border-gray-300 rounded-full px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-gray-700 min-w-[160px]"
            />

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-gray-300 rounded-full px-3 py-1.5 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-gray-700 min-w-[160px]"
            >
              <option value="ALL">Semua Kategori</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 && !loading && (
          <p className="text-xs text-gray-500">
            Tidak ada produk yang cocok dengan filter.
          </p>
        )}

        {loading && (
          <p className="text-xs text-gray-500 mb-2">
            Memuat data produk...
          </p>
        )}

        {filteredProducts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-[11px] text-gray-500 uppercase">
                  <th className="py-2 pr-3">Foto</th>
                  <th className="py-2 pr-3">Nama</th>
                  <th className="py-2 pr-3">Kategori</th>
                  <th className="py-2 pr-3">Harga</th>
                  <th className="py-2 pr-3">Deskripsi</th>
                  <th className="py-2 pr-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 align-top">
                    <td className="py-2 pr-3">
                      <div className="w-14 h-18 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                        <img
                          src={p.image_url || DEFAULT_IMAGE}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = DEFAULT_IMAGE;
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-2 pr-3">
                      <div className="text-[11px] font-semibold">{p.name}</div>
                    </td>
                    <td className="py-2 pr-3 text-[11px] text-gray-600">
                      {p.category}
                    </td>
                    <td className="py-2 pr-3 text-[11px] text-gray-800">
                      Rp {p.price?.toLocaleString("id-ID")}
                    </td>
                    <td className="py-2 pr-3 text-[11px] text-gray-600 max-w-xs">
                      <div className="line-clamp-3">{p.description}</div>
                    </td>
                    <td className="py-2 pr-0 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleEdit(p)}
                          className="px-3 py-1 rounded-full border border-gray-900 text-[11px] hover:bg-gray-900 hover:text-white transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => askDelete(p)}
                          className="px-3 py-1 rounded-full border border-gray-300 text-[11px] text-gray-600 hover:bg-red-50 hover:border-red-400 hover:text-red-600 transition"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* MODAL KONFIRMASI HAPUS */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-sm font-semibold tracking-[0.18em] uppercase text-gray-900">
              Hapus Produk
            </h3>
            <p className="mt-3 text-sm text-gray-700">
              Anda yakin ingin menghapus{" "}
              <span className="font-semibold">
                “{deleteTarget.name}”
              </span>
              ?<br />
              <span className="text-xs text-gray-500">
                Tindakan ini tidak bisa dikembalikan.
              </span>
            </p>

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-full border border-gray-300 text-[11px] uppercase tracking-[0.16em] text-gray-700 hover:bg-gray-100 transition"
              >
                Batal
              </button>
              <button
                onClick={performDelete}
                className="px-4 py-2 rounded-full border border-red-500 bg-red-500 text-[11px] uppercase tracking-[0.16em] text-white hover:bg-red-600 hover:border-red-600 transition"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductAdminPage;
