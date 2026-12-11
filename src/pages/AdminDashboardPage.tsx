import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Edit3,
  FileText,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import type { Category, ProductPost } from '../types';
import { formatDateShort, formatPeso } from '../utils/format';
import { ResilientImage } from '../components/ResilientImage';
import { PriceMovementLabel, VerificationLabel } from '../components/StatusText';

type AdminTab = 'prices' | 'submissions' | 'posts' | 'categories' | 'users';

export function AdminDashboardPage() {
  const {
    user,
    navigate,
    categories,
    markets,
    products,
    marketPrices,
    priceHistory,
    adminPosts,
    adminUsers,
    submissions,
    activityLogs,
    contactMessages,
    apiFetch,
    refreshPublic,
    refreshAdminData,
  } = useCropWatch();

  const [tab, setTab] = useState<AdminTab>('prices');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Price update form state
  const [priceProductId, setPriceProductId] = useState(products[0]?.id || 'prd-cabbage');
  const [priceMarketId, setPriceMarketId] = useState(markets[0]?.id || 'mkt-malaybalay');
  const [currentPrice, setCurrentPrice] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [dateUpdated, setDateUpdated] = useState(new Date().toISOString().slice(0, 10));
  const [confirmVerified, setConfirmVerified] = useState(true);
  const [priceNotes, setPriceNotes] = useState('');

  // Submission review note
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  // Product post form state
  const [editingPost, setEditingPost] = useState<ProductPost | null>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postProductId, setPostProductId] = useState(products[0]?.id || 'prd-cabbage');
  const [postMarketId, setPostMarketId] = useState(markets[0]?.id || 'mkt-malaybalay');
  const [postPrice, setPostPrice] = useState('');
  const [postSummary, setPostSummary] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postImageUrl, setPostImageUrl] = useState('/src/assets/images/market_bukidnon_stall_1796888190289.jpg');
  const [postStatus, setPostStatus] = useState<'published' | 'unpublished'>('published');
  const [postVerified, setPostVerified] = useState(true);

  // Category form state
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const pendingCount = useMemo(
    () => submissions.filter((s) => s.status === 'pending').length,
    [submissions]
  );

  // Protect Admin Dashboard from ordinary users
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto bg-white border border-[#DCE3D5] rounded-xl p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-red-700 mx-auto" />
        <h2 className="font-display text-xl font-bold text-[#1B5E20]">Administrator Access Only</h2>
        <p className="text-sm text-[#5C6B57]">
          This administrative dashboard is protected. Please sign in with an authorized Crop Watch administrator account.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(user ? 'user-dashboard' : 'login')}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
          >
            {user ? 'Go to User Dashboard' : 'Admin Login'}
          </button>
        </div>
      </div>
    );
  }

  const handleSavePrice = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const curr = Number(currentPrice);
      const min = minPrice ? Number(minPrice) : Math.max(1, curr - 5);
      const max = maxPrice ? Number(maxPrice) : curr + 5;
      await apiFetch('/api/admin/prices', {
        method: 'POST',
        body: JSON.stringify({
          productId: priceProductId,
          marketId: priceMarketId,
          currentPrice: curr,
          minPrice: min,
          maxPrice: max,
          dateUpdated,
          confirmVerified,
          notes: priceNotes,
        }),
      });
      await refreshPublic();
      await refreshAdminData();
      setCurrentPrice('');
      setMinPrice('');
      setMaxPrice('');
      setPriceNotes('');
      setFeedback({
        type: 'success',
        msg: confirmVerified
          ? 'Price saved and confirmed as VERIFIED CURRENT MARKET PRICE.'
          : 'Price updated in database.',
      });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Unable to save price.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePrice = async (id: string) => {
    setFeedback(null);
    try {
      await apiFetch(`/api/admin/prices/${id}`, { method: 'DELETE' });
      await refreshPublic();
      await refreshAdminData();
      setFeedback({ type: 'success', msg: 'Market price entry deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const handleReviewSubmission = async (id: string, action: 'approve' | 'reject') => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiFetch(`/api/admin/submissions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ action, adminNote: reviewNotes[id] || '' }),
      });
      await refreshPublic();
      await refreshAdminData();
      setFeedback({
        type: 'success',
        msg:
          action === 'approve'
            ? 'Price submission approved and published as VERIFIED CURRENT MARKET PRICE.'
            : 'Price submission rejected.',
      });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Review failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handlePostImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error('Failed to read file.'));
        r.readAsDataURL(file);
      });
      const res = await apiFetch<{ url: string }>('/api/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      setPostImageUrl(res.url);
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const payload = {
        title: postTitle,
        productId: postProductId,
        marketId: postMarketId,
        price: Number(postPrice),
        imageUrl: postImageUrl,
        summary: postSummary,
        content: postContent,
        status: postStatus,
        confirmVerified: postVerified,
      };
      if (editingPost) {
        await apiFetch(`/api/admin/posts/${editingPost.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', msg: 'Product post updated.' });
      } else {
        await apiFetch('/api/admin/posts', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', msg: 'Product post created.' });
      }
      await refreshPublic();
      await refreshAdminData();
      setEditingPost(null);
      setPostTitle('');
      setPostPrice('');
      setPostSummary('');
      setPostContent('');
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Unable to save post.' });
    } finally {
      setBusy(false);
    }
  };

  const togglePostPublish = async (post: ProductPost) => {
    try {
      await apiFetch(`/api/admin/posts/${post.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: post.status === 'published' ? 'unpublished' : 'published' }),
      });
      await refreshPublic();
      await refreshAdminData();
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Unable to update post.' });
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await apiFetch(`/api/admin/posts/${id}`, { method: 'DELETE' });
      await refreshPublic();
      await refreshAdminData();
      setFeedback({ type: 'success', msg: 'Product post deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      if (editingCat) {
        await apiFetch(`/api/admin/categories/${editingCat.id}`, {
          method: 'PUT',
          body: JSON.stringify({ name: catName, description: catDesc }),
        });
        setFeedback({ type: 'success', msg: 'Category updated.' });
      } else {
        await apiFetch('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify({ name: catName, description: catDesc }),
        });
        setFeedback({ type: 'success', msg: 'Category created.' });
      }
      await refreshPublic();
      await refreshAdminData();
      setEditingCat(null);
      setCatName('');
      setCatDesc('');
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Category save failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    setFeedback(null);
    try {
      await apiFetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
      await refreshPublic();
      await refreshAdminData();
      setFeedback({ type: 'success', msg: `Deleted category ${cat.name}.` });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Cannot delete category.' });
    }
  };

  const toggleUserActive = async (uid: string, currentActive: boolean) => {
    setFeedback(null);
    try {
      await apiFetch(`/api/admin/users/${uid}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !currentActive }),
      });
      await refreshAdminData();
      setFeedback({ type: 'success', msg: 'User account status updated.' });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Update failed.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Link to Product Management */}
      <div className="bg-white border border-[#DCE3D5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2E7D32] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Authorized Administrator Console</span>
          </p>
          <h2 className="font-display text-2xl font-bold text-[#1B5E20] mt-1">
            Crop Watch Admin Dashboard
          </h2>
          <p className="text-xs text-[#5C6B57] mt-1">
            Manage products, verify Bukidnon market prices, review farmer submissions, and monitor user activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('product-management')}
            className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] whitespace-nowrap"
          >
            Open Product Management
          </button>
          <button
            type="button"
            onClick={() => navigate('markets')}
            className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border border-[#DCE3D5] text-[#1B5E20] hover:bg-[#F5F7F2] whitespace-nowrap"
          >
            Manage Markets
          </button>
        </div>
      </div>

      {/* Required 4 Dashboard Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Total Products</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">{products.length}</p>
          <p className="text-xs text-[#5C6B57] mt-1">Across {categories.length} categories</p>
        </div>
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Total Registered Users</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">{adminUsers.length}</p>
          <p className="text-xs text-[#5C6B57] mt-1">Farmers, vendors, buyers, admins</p>
        </div>
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Total Market Locations</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">{markets.length}</p>
          <p className="text-xs text-[#5C6B57] mt-1">Bukidnon public markets</p>
        </div>
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Total Price Updates</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">
            {marketPrices.length + priceHistory.length}
          </p>
          <p className="text-xs text-[#5C6B57] mt-1">{pendingCount} pending user submissions</p>
        </div>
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

      {/* Admin Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#DCE3D5] rounded-xl w-fit">
        {(
          [
            { id: 'prices', label: 'Post & Verify Prices' },
            { id: 'submissions', label: `Price Submissions (${pendingCount})` },
            { id: 'posts', label: `Product Posts (${adminPosts.length})` },
            { id: 'categories', label: 'Categories' },
            { id: 'users', label: 'Users & Activity' },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#1B5E20] text-white'
                : 'text-[#5C6B57] hover:bg-[#F5F7F2] hover:text-[#1B5E20]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Post & Verify Market Prices */}
      {tab === 'prices' && (
        <div className="space-y-6">
          <form onSubmit={handleSavePrice} className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1B5E20]">
              Post or Update Market Price
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Product</label>
                <select
                  value={priceProductId}
                  onChange={(e) => setPriceProductId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Market Location</label>
                <select
                  value={priceMarketId}
                  onChange={(e) => setPriceMarketId(e.target.value)}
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
                  required
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(e.target.value)}
                  placeholder="72"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Update Date</label>
                <input
                  type="date"
                  required
                  value={dateUpdated}
                  onChange={(e) => setDateUpdated(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Minimum Price (₱)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Auto (-5)"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Maximum Price (₱)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Auto (+5)"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Verification Notes</label>
                <input
                  type="text"
                  value={priceNotes}
                  onChange={(e) => setPriceNotes(e.target.value)}
                  placeholder="Verified with market supervisor"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1B5E20] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmVerified}
                  onChange={(e) => setConfirmVerified(e.target.checked)}
                  className="rounded border-[#DCE3D5] text-[#1B5E20]"
                />
                <span>Confirm & label as VERIFIED CURRENT MARKET PRICE</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] disabled:opacity-60"
              >
                {busy ? 'Saving...' : 'Save Market Price'}
              </button>
            </div>
          </form>

          <div className="bg-white border border-[#DCE3D5] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Market</th>
                    <th className="px-4 py-3 text-right">Current</th>
                    <th className="px-4 py-3 text-right">Range</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE0]">
                  {marketPrices.slice(0, 30).map((mp) => (
                    <tr key={mp.id} className="hover:bg-[#FAFBF8]">
                      <td className="px-4 py-3 font-semibold text-[#1B5E20]">{mp.productName}</td>
                      <td className="px-4 py-3 text-xs text-[#3C3C3C]">{mp.marketName}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#1B5E20]">
                        {formatPeso(mp.currentPrice)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs text-[#5C6B57]">
                        {formatPeso(mp.minPrice, 0)}–{formatPeso(mp.maxPrice, 0)}
                      </td>
                      <td className="px-4 py-3">
                        <PriceMovementLabel status={mp.priceStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <VerificationLabel status={mp.verificationStatus} />
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5C6B57] tabular-nums">
                        {formatDateShort(mp.dateUpdated)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeletePrice(mp.id)}
                          className="p-1.5 rounded-md text-red-700 hover:bg-red-50"
                          aria-label={`Delete price for ${mp.productName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Price Submissions Approval */}
      {tab === 'submissions' && (
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">
            Farmer & Consumer Price Submissions
          </h3>
          {submissions.length === 0 ? (
            <p className="text-sm text-[#5C6B57]">No price submissions received yet.</p>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="border border-[#DCE3D5] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#5C6B57]">
                      Submitted by <strong className="text-[#1B5E20]">{sub.userName}</strong> ({sub.userType}) · Observed {formatDateShort(sub.observedDate)}
                    </p>
                    <h4 className="font-display text-base font-bold text-[#1B5E20]">
                      {sub.productName} at {sub.marketName} —{' '}
                      <span className="font-mono tabular-nums">{formatPeso(sub.suggestedPrice)}</span> ({sub.unit})
                    </h4>
                    <p className="text-xs text-[#5C6B57]">
                      Range: {formatPeso(sub.minPrice, 0)} – {formatPeso(sub.maxPrice, 0)} · {sub.notes || 'No extra notes'}
                    </p>
                    <p className="text-xs font-semibold capitalize">
                      Status:{' '}
                      <span
                        className={
                          sub.status === 'approved'
                            ? 'text-[#1B5E20]'
                            : sub.status === 'rejected'
                            ? 'text-red-700'
                            : 'text-[#B78B00]'
                        }
                      >
                        {sub.status}
                      </span>
                    </p>
                  </div>

                  {sub.status === 'pending' && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                      <input
                        type="text"
                        value={reviewNotes[sub.id] || ''}
                        onChange={(e) => setReviewNotes({ ...reviewNotes, [sub.id]: e.target.value })}
                        placeholder="Optional review note"
                        className="px-3 py-2 text-xs border border-[#DCE3D5] rounded-lg"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReviewSubmission(sub.id, 'approve')}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve & Verify</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReviewSubmission(sub.id, 'reject')}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Product Posting System */}
      {tab === 'posts' && (
        <div className="space-y-6">
          <form onSubmit={handleSavePost} className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1B5E20] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#2E7D32]" />
              <span>{editingPost ? 'Edit Product Post' : 'Create New Product Post'}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Post Headline</label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g. Fresh Carrot Harvest Update in Impasug-ong"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Product</label>
                  <select
                    value={postProductId}
                    onChange={(e) => setPostProductId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Market Location</label>
                  <select
                    value={postMarketId}
                    onChange={(e) => setPostMarketId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                  >
                    {markets.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Featured Price (₱)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  required
                  value={postPrice}
                  onChange={(e) => setPostPrice(e.target.value)}
                  placeholder="85"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Post Visibility</label>
                <select
                  value={postStatus}
                  onChange={(e) => setPostStatus(e.target.value as 'published' | 'unpublished')}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                >
                  <option value="published">Published (Visible to Users)</option>
                  <option value="unpublished">Unpublished (Draft)</option>
                </select>
              </div>
              <div className="flex items-center gap-3 pt-4 md:pt-0">
                <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#DCE3D5] shrink-0">
                  <ResilientImage src={postImageUrl} alt="Post preview" />
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#F5F7F2] border border-[#DCE3D5] text-[#1B5E20] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePostImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Short Summary</label>
              <input
                type="text"
                required
                value={postSummary}
                onChange={(e) => setPostSummary(e.target.value)}
                placeholder="One-sentence market summary for farmers and buyers..."
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Full Market Advisory Details</label>
              <textarea
                rows={3}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="Supply observations, quality notes, and pricing guidance..."
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B5E20] cursor-pointer">
                <input
                  type="checkbox"
                  checked={postVerified}
                  onChange={(e) => setPostVerified(e.target.checked)}
                />
                <span>Mark post price as VERIFIED CURRENT MARKET PRICE</span>
              </label>
              <div className="flex items-center gap-2">
                {editingPost && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPost(null);
                      setPostTitle('');
                      setPostPrice('');
                      setPostSummary('');
                      setPostContent('');
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-medium border border-[#DCE3D5]"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
                >
                  {editingPost ? 'Update Post' : 'Create Product Post'}
                </button>
              </div>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {adminPosts.map((post) => (
              <div key={post.id} className="bg-white border border-[#DCE3D5] rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#5C6B57]">
                      {post.categoryName} · {post.marketName} ·{' '}
                      <strong className={post.status === 'published' ? 'text-[#1B5E20]' : 'text-[#B78B00]'}>
                        {post.status.toUpperCase()}
                      </strong>
                    </p>
                    <h4 className="font-display font-bold text-[#1B5E20] mt-0.5">{post.title}</h4>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-[#1B5E20]">
                    {formatPeso(post.price)}
                  </span>
                </div>
                <p className="text-xs text-[#3C3C3C]">{post.summary}</p>
                <div className="flex items-center justify-between pt-2 border-t border-[#E6ECE0]">
                  <button
                    type="button"
                    onClick={() => togglePostPublish(post)}
                    className="text-xs font-semibold text-[#1B5E20] hover:underline"
                  >
                    {post.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPost(post);
                        setPostTitle(post.title);
                        setPostProductId(post.productId);
                        setPostMarketId(post.marketId);
                        setPostPrice(String(post.price));
                        setPostSummary(post.summary);
                        setPostContent(post.content);
                        setPostImageUrl(post.imageUrl);
                        setPostStatus(post.status);
                        setPostVerified(post.verificationStatus === 'VERIFIED');
                      }}
                      className="p-1.5 rounded-md text-[#1B5E20] hover:bg-[#EFF4EA]"
                      aria-label={`Edit ${post.title}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="p-1.5 rounded-md text-red-700 hover:bg-red-50"
                      aria-label={`Delete ${post.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Categories */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveCategory} className="lg:col-span-5 bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4 h-fit">
            <h3 className="font-display text-lg font-bold text-[#1B5E20]">
              {editingCat ? `Edit Category: ${editingCat.name}` : 'Add Agricultural Category'}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Category Name</label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Vegetables"
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Description</label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Scope of crops within this category..."
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
              >
                <Plus className="w-4 h-4" />
                <span>{editingCat ? 'Update Category' : 'Add Category'}</span>
              </button>
              {editingCat && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(null);
                    setCatName('');
                    setCatDesc('');
                  }}
                  className="px-3 py-2 rounded-lg text-xs border border-[#DCE3D5]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#DCE3D5] rounded-xl divide-y divide-[#E6ECE0]">
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-display font-bold text-[#1B5E20]">{cat.name}</h4>
                  <p className="text-xs text-[#5C6B57] mt-0.5">{cat.description}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCat(cat);
                      setCatName(cat.name);
                      setCatDesc(cat.description);
                    }}
                    className="p-1.5 rounded-md text-[#1B5E20] hover:bg-[#EFF4EA]"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    className="p-1.5 rounded-md text-red-700 hover:bg-red-50"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Users & Activity */}
      {tab === 'users' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#DCE3D5] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DCE3D5]">
              <h3 className="font-display text-lg font-bold text-[#1B5E20]">Registered Users</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role / Type</th>
                    <th className="px-4 py-3">Municipality</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE0]">
                  {adminUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-semibold text-[#1B5E20]">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-[#3C3C3C]">{u.email}</td>
                      <td className="px-4 py-3 text-xs capitalize text-[#5C6B57]">
                        {u.role} · {u.userType}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#3C3C3C]">{u.municipality}</td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        <span className={u.isActive ? 'text-[#1B5E20]' : 'text-red-700'}>
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.id !== user.id && (
                          <button
                            type="button"
                            onClick={() => toggleUserActive(u.id, u.isActive)}
                            className="text-xs font-semibold text-[#1B5E20] hover:underline"
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#1B5E20]">
                Farmer & User Activity Log
              </h3>
              <div className="divide-y divide-[#E6ECE0] max-h-80 overflow-y-auto">
                {activityLogs.slice(0, 25).map((log) => (
                  <div key={log.id} className="py-2.5 text-xs">
                    <p className="font-semibold text-[#1B5E20]">
                      {log.userName} · <span className="text-[#2E7D32]">{log.action}</span>
                    </p>
                    <p className="text-[#3C3C3C] mt-0.5">{log.details}</p>
                    <p className="text-[#5C6B57] mt-0.5 tabular-nums">{formatDateShort(log.timestamp)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#1B5E20]">
                Contact Inquiries ({contactMessages.length})
              </h3>
              {contactMessages.length === 0 ? (
                <p className="text-sm text-[#5C6B57]">No contact messages received yet.</p>
              ) : (
                <div className="divide-y divide-[#E6ECE0] max-h-80 overflow-y-auto">
                  {contactMessages.map((m) => (
                    <div key={m.id} className="py-3 text-xs space-y-1">
                      <p className="font-semibold text-[#1B5E20]">
                        {m.subject} — {m.name} ({m.municipality})
                      </p>
                      <p className="text-[#3C3C3C]">{m.message}</p>
                      <p className="text-[#5C6B57]">
                        {m.email} · {formatDateShort(m.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
