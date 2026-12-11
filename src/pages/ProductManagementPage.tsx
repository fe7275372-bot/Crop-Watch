import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, Edit3, Plus, ShieldAlert, Trash2, Upload } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import type { Product, ProductUnit } from '../types';
import { formatDateShort, formatPeso } from '../utils/format';
import { ResilientImage } from '../components/ResilientImage';
import { VerificationLabel } from '../components/StatusText';

export function ProductManagementPage() {
  const {
    user,
    navigate,
    categories,
    markets,
    products,
    marketPrices,
    apiFetch,
    refreshPublic,
    refreshAdminData,
  } = useCropWatch();

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Product fields
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat-vegetables');
  const [unit, setUnit] = useState<ProductUnit>('per kilo');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/src/assets/images/category_vegetables_1796888189600.jpg');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);

  // Optional initial/updated market price right inside product form
  const [marketId, setMarketId] = useState(markets[0]?.id || 'mkt-malaybalay');
  const [currentPrice, setCurrentPrice] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [dateUpdated, setDateUpdated] = useState(new Date().toISOString().slice(0, 10));
  const [confirmVerified, setConfirmVerified] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [search, setSearch] = useState('');

  // Must guard non-admin access
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto bg-white border border-[#DCE3D5] rounded-xl p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-red-700 mx-auto" />
        <h2 className="font-display text-xl font-bold text-[#1B5E20]">Administrator Access Required</h2>
        <p className="text-sm text-[#5C6B57]">
          Product management is restricted to authorized Crop Watch administrators.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(user ? 'user-dashboard' : 'login')}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
          >
            {user ? 'Return to User Dashboard' : 'Sign In as Admin'}
          </button>
        </div>
      </div>
    );
  }

  const openAdd = () => {
    setEditingProduct(null);
    setName('');
    setCategoryId(categories[0]?.id || 'cat-vegetables');
    setUnit('per kilo');
    setDescription('');
    setImageUrl('/src/assets/images/category_vegetables_1796888189600.jpg');
    setIsAvailable(true);
    setIsFeatured(false);
    setIsPopular(false);
    setMarketId(markets[0]?.id || 'mkt-malaybalay');
    setCurrentPrice('');
    setMinPrice('');
    setMaxPrice('');
    setDateUpdated(new Date().toISOString().slice(0, 10));
    setConfirmVerified(true);
    setShowForm(true);
    setFeedback(null);
  };

  const openEdit = (prod: Product) => {
    const firstPrice = marketPrices.find((mp) => mp.productId === prod.id);
    setEditingProduct(prod);
    setName(prod.name);
    setCategoryId(prod.categoryId);
    setUnit(prod.unit);
    setDescription(prod.description);
    setImageUrl(prod.imageUrl);
    setIsAvailable(prod.isAvailable);
    setIsFeatured(prod.isFeatured);
    setIsPopular(prod.isPopular);
    setMarketId(firstPrice?.marketId || markets[0]?.id || 'mkt-malaybalay');
    setCurrentPrice(firstPrice ? String(firstPrice.currentPrice) : '');
    setMinPrice(firstPrice ? String(firstPrice.minPrice) : '');
    setMaxPrice(firstPrice ? String(firstPrice.maxPrice) : '');
    setDateUpdated(firstPrice?.dateUpdated || new Date().toISOString().slice(0, 10));
    setConfirmVerified(true);
    setShowForm(true);
    setFeedback(null);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const res = await apiFetch<{ url: string }>('/api/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      setImageUrl(res.url);
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Image upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      let savedProductId = editingProduct?.id || '';
      if (editingProduct) {
        const res = await apiFetch<{ product: Product }>(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name,
            categoryId,
            unit,
            description,
            imageUrl,
            isAvailable,
            isFeatured,
            isPopular,
          }),
        });
        savedProductId = res.product.id;
      } else {
        const res = await apiFetch<{ product: Product }>('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify({
            name,
            categoryId,
            unit,
            description,
            imageUrl,
            isAvailable,
            isFeatured,
            isPopular,
          }),
        });
        savedProductId = res.product.id;
      }

      // If price was entered, create/update market price for the chosen market
      if (currentPrice && Number(currentPrice) > 0 && savedProductId) {
        const curr = Number(currentPrice);
        const min = minPrice && Number(minPrice) > 0 ? Number(minPrice) : Math.max(1, curr - 5);
        const max = maxPrice && Number(maxPrice) >= curr ? Number(maxPrice) : curr + 5;
        await apiFetch('/api/admin/prices', {
          method: 'POST',
          body: JSON.stringify({
            productId: savedProductId,
            marketId,
            currentPrice: curr,
            minPrice: min,
            maxPrice: max,
            unit,
            dateUpdated,
            confirmVerified,
          }),
        });
      }

      await refreshPublic();
      await refreshAdminData();
      setShowForm(false);
      setFeedback({
        type: 'success',
        msg: editingProduct ? `Updated ${name}.` : `Added ${name} to Crop Watch catalog.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (prod: Product) => {
    setFeedback(null);
    try {
      await apiFetch(`/api/admin/products/${prod.id}`, { method: 'DELETE' });
      await refreshPublic();
      await refreshAdminData();
      setFeedback({ type: 'success', msg: `Deleted ${prod.name}.` });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const toggleAvailability = async (prod: Product) => {
    try {
      await apiFetch(`/api/admin/products/${prod.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isAvailable: !prod.isAvailable }),
      });
      await refreshPublic();
      await refreshAdminData();
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Update failed.' });
    }
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.categoryName.toLowerCase().includes(q))
      .map((prod) => {
        const primaryPrice = marketPrices.find((mp) => mp.productId === prod.id);
        return { prod, primaryPrice };
      });
  }, [products, marketPrices, search]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1B5E20]">Product Management</h2>
          <p className="text-sm text-[#5C6B57] mt-1">
            Add, edit, or delete agricultural products within Bukidnon&apos;s 5 core categories, upload product photos, and manage market prices.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-[#1B5E20]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-5">
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">
            {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Agricultural Product'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Product Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Red Bell Pepper or Sweet Corn"
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Product Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Product Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as ProductUnit)}
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              >
                <option value="per kilo">per kilo</option>
                <option value="per sack">per sack</option>
                <option value="per piece">per piece</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Variety notes, origin municipality, or quality grade..."
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#3C3C3C]">Product Image</label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-16 rounded-lg overflow-hidden border border-[#DCE3D5] shrink-0">
                  <ResilientImage src={imageUrl} alt={name || 'Product preview'} />
                </div>
                <div className="space-y-2 flex-1">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#F5F7F2] border border-[#DCE3D5] text-[#1B5E20] hover:bg-[#E7EFE1] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Product Photo'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-[#5C6B57]">PNG, JPG, or WEBP up to 4MB.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Market Price Settings */}
          <div className="pt-4 border-t border-[#E6ECE0] space-y-3">
            <h4 className="text-sm font-bold text-[#1B5E20]">
              Market Price Entry (Optional — Updates Market Price Board)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Market Location</label>
                <select
                  value={marketId}
                  onChange={(e) => setMarketId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                >
                  {markets.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Current Price (₱)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(e.target.value)}
                  placeholder="70"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Min Price (₱)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="65"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Max Price (₱)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="76"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Price Update Date</label>
                <input
                  type="date"
                  value={dateUpdated}
                  onChange={(e) => setDateUpdated(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#3C3C3C]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="rounded border-[#DCE3D5] text-[#1B5E20]"
              />
              <span>Available in Market</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded border-[#DCE3D5] text-[#1B5E20]"
              />
              <span>Featured Product</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="rounded border-[#DCE3D5] text-[#1B5E20]"
              />
              <span>Popular Product</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#1B5E20] font-semibold">
              <input
                type="checkbox"
                checked={confirmVerified}
                onChange={(e) => setConfirmVerified(e.target.checked)}
                className="rounded border-[#DCE3D5] text-[#1B5E20]"
              />
              <span>Confirm as VERIFIED CURRENT MARKET PRICE</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-lg text-sm font-medium border border-[#DCE3D5] text-[#3C3C3C] hover:bg-[#F5F7F2]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search Bar */}
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter products by name or category..."
          className="w-full sm:max-w-sm px-3.5 py-2 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
        />
        <span className="text-xs text-[#5C6B57] tabular-nums">{rows.length} products listed</span>
      </div>

      {/* Required Product Management Table */}
      <div className="bg-white border border-[#DCE3D5] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
              <tr>
                <th className="px-4 py-3.5">Product Image</th>
                <th className="px-4 py-3.5">Product Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Market</th>
                <th className="px-4 py-3.5 text-right">Current Price</th>
                <th className="px-4 py-3.5">Unit</th>
                <th className="px-4 py-3.5">Date Updated</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECE0]">
              {rows.map(({ prod, primaryPrice }) => (
                <tr key={prod.id} className="hover:bg-[#FAFBF8]">
                  <td className="px-4 py-3">
                    <div className="w-12 h-10 rounded-md overflow-hidden border border-[#DCE3D5]">
                      <ResilientImage src={prod.imageUrl} alt={prod.name} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1B5E20]">{prod.name}</p>
                    <button
                      type="button"
                      onClick={() => toggleAvailability(prod)}
                      className={`text-[11px] font-medium hover:underline ${
                        prod.isAvailable ? 'text-[#2E7D32]' : 'text-red-700'
                      }`}
                    >
                      {prod.isAvailable ? 'Available (Click to toggle)' : 'Unavailable (Click to toggle)'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-[#5C6B57]">{prod.categoryName}</td>
                  <td className="px-4 py-3 text-xs text-[#3C3C3C]">
                    {primaryPrice ? (
                      <div>
                        <span>{primaryPrice.marketName}</span>
                        <span className="block mt-0.5">
                          <VerificationLabel status={primaryPrice.verificationStatus} />
                        </span>
                      </div>
                    ) : (
                      <span className="text-[#5C6B57]">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#1B5E20]">
                    {primaryPrice ? formatPeso(primaryPrice.currentPrice) : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5C6B57]">{prod.unit}</td>
                  <td className="px-4 py-3 text-xs text-[#5C6B57] tabular-nums">
                    {formatDateShort(primaryPrice?.dateUpdated || prod.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(prod)}
                        className="p-1.5 rounded-md text-[#1B5E20] hover:bg-[#EFF4EA]"
                        aria-label={`Edit ${prod.name}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod)}
                        className="p-1.5 rounded-md text-red-700 hover:bg-red-50"
                        aria-label={`Delete ${prod.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
