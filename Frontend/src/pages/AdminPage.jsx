import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import { formatCurrency as formatPrice } from "../utils/currencyFormatter";

// Small helpers so this page reads like the rest of the site.
const call = async (method, url, data) => (await api({ method, url, data })).data.data;
const errorText = (err) => err.response?.data?.message || err.message;
const inputClass =
  "w-full bg-gray-800 text-white px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent";
const buttonClass =
  "bg-brand-accent text-white font-bold py-3 px-6 rounded-md hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed";
const formatDate = (value) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const Spinner = () => <p className="text-center text-gray-400 py-16">Loading...</p>;
const ErrorBox = ({ message, onRetry }) => (
  <div className="text-center py-16">
    <p className="text-red-400">{message}</p>
    {onRetry && <button onClick={onRetry} className="mt-3 text-brand-accent underline">Try again</button>}
  </div>
);
const STATUS_STYLE = {
  Processing: "bg-blue-900 text-blue-200",
  Shipped: "bg-yellow-900 text-yellow-200",
  Delivered: "bg-green-900 text-green-200",
  Cancelled: "bg-gray-800 text-gray-400",
};
const StatusBadge = ({ status }) => <span className={`text-xs font-bold px-2 py-1 rounded ${STATUS_STYLE[status] || ""}`}>{status}</span>;

const GENDERS = ["Men", "Women", "Kids", "Unisex"];
const TYPES = ["Top", "Bottom", "Outerwear", "Dress", "Footwear", "Accessory"];
const NEXT_STATUS = { Processing: ["Shipped", "Cancelled"], Shipped: ["Delivered", "Cancelled"], Delivered: [], Cancelled: [] };

const EMPTY_PRODUCT = {
  name: "", description: "", price: "", stock: "", category: "", gender: "Unisex", type: "Top",
  colors: "", sizes: "S, M, L, XL", tags: "", trending: false, imageUrl: "",
};

// ---------- Product form (add + edit) ----------

function ProductForm({ categories, initial, onSaved, onCancel }) {
  const isEdit = Boolean(initial?._id);
  const [form, setForm] = useState(() =>
    initial
      ? {
          ...EMPTY_PRODUCT,
          ...initial,
          category: initial.category?._id || initial.category,
          colors: (initial.colors || []).join(", "),
          sizes: (initial.sizes || []).join(", "),
          tags: (initial.tags || []).join(", "),
          imageUrl: "",
        }
      : { ...EMPTY_PRODUCT, category: categories[0]?._id || "" }
  );
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    // Sent as a form so an image file can go with it. The server converts the text values.
    const body = new FormData();
    for (const key of Object.keys(EMPTY_PRODUCT)) {
      const value = form[key];
      if (key === "imageUrl" && !value) continue;
      body.append(key, String(value));
    }
    if (file) body.append("productImage", file);

    try {
      const saved = isEdit
        ? await call("patch", `/products/${initial._id}`, body)
        : await call("post", "/products/create", body);
      toast.success(isEdit ? "Product updated" : "Product created");
      onSaved(saved);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const field = (label, key, props = {}) => (
    <label className="block">
      <span className="block text-sm text-gray-400 mb-1">{label}</span>
      <input value={form[key]} onChange={set(key)} className={inputClass} {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className="bg-gray-900 border border-brand-accent/50 rounded-lg p-6 mb-8 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-primary tracking-widest uppercase">{isEdit ? "Edit product" : "New product"}</h2>
        <button type="button" onClick={onCancel} aria-label="Close"><X /></button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {field("Name", "name", { required: true, minLength: 2 })}
        <label className="block">
          <span className="block text-sm text-gray-400 mb-1">Style (category)</span>
          <select required value={form.category} onChange={set("category")} className={inputClass}>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </label>
        {field("Price (₹)", "price", { required: true, type: "number", min: 0, step: "1" })}
        {field("Stock", "stock", { required: true, type: "number", min: 0, step: "1" })}
        <label className="block">
          <span className="block text-sm text-gray-400 mb-1">For</span>
          <select value={form.gender} onChange={set("gender")} className={inputClass}>
            {GENDERS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm text-gray-400 mb-1">Type (used by "Complete the look")</span>
          <select value={form.type} onChange={set("type")} className={inputClass}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        {field("Colours (comma separated, used by JARVIS)", "colors", { placeholder: "black, white" })}
        {field("Sizes (comma separated)", "sizes", { placeholder: "S, M, L, XL  or  7, 8, 9" })}
        {field("Tags (comma separated)", "tags", { placeholder: "jacket, winter, party" })}
        <label className="flex items-center gap-2 mt-6">
          <input type="checkbox" checked={form.trending} onChange={set("trending")} className="accent-brand-accent w-5 h-5" />
          <span>Show in "Trending now"</span>
        </label>
      </div>
      <label className="block">
        <span className="block text-sm text-gray-400 mb-1">Description</span>
        <textarea required minLength={5} rows={3} value={form.description} onChange={set("description")} className={inputClass} />
      </label>
      <div className="grid md:grid-cols-2 gap-4">
        {field(isEdit ? "New image URL (leave empty to keep the current one)" : "Image URL", "imageUrl", {
          type: "url",
          placeholder: "https://...",
        })}
        <label className="block">
          <span className="block text-sm text-gray-400 mb-1">...or upload an image (needs Cloudinary)</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm text-gray-300 mt-2" />
        </label>
      </div>
      <button disabled={saving} className={buttonClass}>{saving ? "SAVING..." : isEdit ? "SAVE CHANGES" : "CREATE PRODUCT"}</button>
    </form>
  );
}

// ---------- Tabs ----------

function ProductsTab({ categories }) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product

  const load = useCallback(() => {
    setError("");
    call("get", "/products?limit=60&sort=newest")
      .then((data) => setProducts(data.products))
      .catch((err) => setError(errorText(err)));
  }, []);

  useEffect(load, [load]);

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await call("delete", `/products/${product._id}`);
      setProducts((list) => list.filter((p) => p._id !== product._id));
      toast.success("Product deleted");
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!products) return <Spinner />;

  return (
    <>
      {editing ? (
        <ProductForm
          categories={categories}
          initial={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      ) : (
        <button onClick={() => setEditing("new")} className={`${buttonClass} mb-6 inline-flex items-center gap-2`}>
          <Plus size={18} /> Add product
        </button>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-gray-400 border-b border-gray-800">
            <tr><th className="py-2">Product</th><th>Style</th><th>Price</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b border-gray-900">
                <td className="py-3 flex items-center gap-3">
                  <img src={p.productImage?.url} alt="" className="w-10 h-12 object-cover rounded" />
                  <span>{p.name}{p.trending && <span className="ml-2 text-xs text-brand-accent">TRENDING</span>}</span>
                </td>
                <td>{p.category?.name}</td>
                <td>{formatPrice(p.price)}</td>
                <td className={p.stock === 0 ? "text-red-400" : ""}>{p.stock}</td>
                <td className="text-right whitespace-nowrap">
                  <button onClick={() => { setEditing(p); window.scrollTo(0, 0); }} className="p-2 hover:text-brand-accent" aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => remove(p)} className="p-2 hover:text-red-400" aria-label="Delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    call("get", "/orders/admin/all").then(setOrders).catch((err) => setError(errorText(err)));
  }, []);

  useEffect(load, [load]);

  const changeStatus = async (order, status) => {
    if (status === "Cancelled" && !window.confirm("Cancel this order? Stock will be returned.")) return;
    try {
      const updated = await call("patch", `/orders/admin/status/${order._id}`, { status });
      setOrders((list) => list.map((o) => (o._id === order._id ? { ...updated, owner: o.owner } : o)));
      toast.success(`Order marked ${status}`);
    } catch (err) {
      toast.error(errorText(err));
      load();
    }
  };

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!orders) return <Spinner />;
  if (!orders.length) return <p className="text-gray-400 text-center">No orders yet.</p>;

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order._id} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="font-bold">#{order._id.slice(-8).toUpperCase()} · {formatPrice(order.totalPrice)}</p>
              <p className="text-sm text-gray-400">
                {order.owner?.fullName || "Deleted user"} · {formatDate(order.createdAt)} · {order.shippingInfo?.city} {order.shippingInfo?.pinCode}{order.shippingInfo?.phone ? ` · ${order.shippingInfo.phone}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={order.orderStatus} />
              {(NEXT_STATUS[order.orderStatus] || []).map((status) => (
                <button key={status} onClick={() => changeStatus(order, status)} className="text-xs border border-gray-600 rounded px-2 py-1 hover:border-brand-accent">
                  Mark {status}
                </button>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-300 mt-2">
            {order.orderItems.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} × ${i.quantity}`).join(", ")}
          </p>
        </div>
      ))}
    </div>
  );
}

function CategoriesTab({ categories, reload }) {
  const [form, setForm] = useState({ name: "", slug: "" });

  const add = async (event) => {
    event.preventDefault();
    try {
      await call("post", "/categories/create", form);
      setForm({ name: "", slug: "" });
      toast.success("Category added");
      reload();
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete the "${category.name}" style?`)) return;
    try {
      await call("delete", `/categories/${category._id}`);
      toast.success("Category deleted");
      reload();
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="max-w-xl">
      <form onSubmit={add} className="flex flex-wrap gap-2 mb-6">
        <input
          required
          placeholder="Name (e.g. Gym Wear)"
          value={form.name}
          onChange={(e) =>
            setForm({ name: e.target.value, slug: e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") })
          }
          className={`${inputClass} flex-1`}
        />
        <input required placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={`${inputClass} w-40`} />
        <button className={buttonClass}>Add</button>
      </form>
      <ul className="divide-y divide-gray-800">
        {categories.map((c) => (
          <li key={c._id} className="flex justify-between items-center py-3">
            <span>{c.name} <span className="text-gray-500 text-sm">/style/{c.slug}</span></span>
            <button onClick={() => remove(c)} className="text-gray-400 hover:text-red-400" aria-label="Delete"><Trash2 size={16} /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Page ----------

const TABS = ["Products", "Orders", "Categories"];

const Admin = () => {
  const [tab, setTab] = useState("Products");
  const [categories, setCategories] = useState([]);

  const loadCategories = useCallback(() => {
    call("get", "/categories").then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(loadCategories, [loadCategories]);

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4">
      <div className="container mx-auto">
      <h1 className="text-5xl md:text-6xl font-primary tracking-widest text-center uppercase mb-10">Admin</h1>
      <div className="flex justify-center gap-2 mb-10">
        {TABS.map((name) => (
          <button
            key={name}
            onClick={() => setTab(name)}
            className={`px-6 py-2 rounded-full font-semibold ${tab === name ? "bg-brand-accent text-white" : "bg-gray-800 text-gray-300 hover:bg-gray-700"}`}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === "Products" && <ProductsTab categories={categories} />}
      {tab === "Orders" && <OrdersTab />}
      {tab === "Categories" && <CategoriesTab categories={categories} reload={loadCategories} />}
      </div>
    </div>
  );
};

export default Admin;
