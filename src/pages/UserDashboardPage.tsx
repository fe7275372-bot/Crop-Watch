import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, MapPin, PlusCircle, Search, Sprout } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { formatDateShort, formatPeso } from '../utils/format';
import { ResilientImage } from '../components/ResilientImage';
import { PriceMovementLabel, VerificationLabel } from '../components/StatusText';

export function UserDashboardPage() {
  const {
    user,
    navigate,
    categories,
    markets,
    products,
    marketPrices,
    productPosts,
    mySubmissions,
    openProductDetail,
    apiFetch,
    refreshUserSession,
  } = useCropWatch();

  const [search, setSearch] = useState('');
  const [marketFilter, setMarketFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Price submission form state
  const [subProductId, setSubProductId] = useState(products[0]?.id || 'prd-cabbage');
  const [subMarketId, setSubMarketId] = useState(markets[0]?.id || 'mkt-malaybalay');
  const [suggestedPrice, setSuggestedPrice] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [observedDate, setObservedDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const filteredPrices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return marketPrices.filter((mp) => {
      if (marketFilter !== 'all' && mp.marketId !== marketFilter) return false;
      if (categoryFilter !== 'all' && mp.categoryId !== categoryFilter) return false;
      if (q && !mp.productName.toLowerCase().includes(q) && !mp.marketName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [marketPrices, marketFilter, categoryFilter, search]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return productPosts.filter((post) => {
      if (marketFilter !== 'all' && post.marketId !== marketFilter) return false;
      if (categoryFilter !== 'all' && post.categoryId !== categoryFilter) return false;
      if (q && !post.title.toLowerCase().includes(q) && !post.productName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [productPosts, marketFilter, categoryFilter, search]);

  const featuredProducts = useMemo(() => products.filter((p) => p.isFeatured).slice(0, 4), [products]);
  const popularProducts = useMemo(() => products.filter((p) => p.isPopular).slice(0, 6), [products]);

  const handleSubmission = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('login');
      return;
    }
    setSubmitFeedback(null);
    const priceNum = Number(suggestedPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setSubmitFeedback({ type: 'error', msg: 'Please enter a valid positive suggested price in ₱.' });
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          productId: subProductId,
          marketId: subMarketId,
          suggestedPrice: priceNum,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          observedDate,
          notes,
        }),
      });
      await refreshUserSession();
      setSuggestedPrice('');
      setMinPrice('');
      setMaxPrice('');
      setNotes('');
      setSubmitFeedback({
        type: 'success',
        msg: 'Suggested market price submitted for administrator review and verification.',
      });
    } catch (err) {
      setSubmitFeedback({
        type: 'error',
        msg: err instanceof Error ? err.message : 'Unable to submit price report.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner & Search */}
      <div className="bg-white border border-[#DCE3D5] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#2E7D32]">
              {user ? `Welcome back, ${user.name}` : 'Bukidnon Farmer & Consumer Market Feed'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B5E20] mt-1">
              {user ? 'Your Agricultural Market Dashboard' : 'Monitor Bukidnon Produce Prices'}
            </h2>
            <p className="text-sm text-[#5C6B57] mt-1">
              {user
                ? `${user.userType.charAt(0).toUpperCase() + user.userType.slice(1)} · ${user.municipality}, Bukidnon`
                : 'Sign in or register to submit local market price observations for administrator verification.'}
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => navigate('login')}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] whitespace-nowrap shrink-0"
            >
              Sign In to Submit Prices
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5C6B57] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or posts..."
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
          >
            <option value="all">All 5 Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value)}
            aria-label="Filter by Bukidnon market"
            className="px-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
          >
            <option value="all">All Bukidnon Markets</option>
            {markets.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Featured & Popular Produce */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#1B5E20]">Featured Agricultural Products</h3>
            <button
              type="button"
              onClick={() => navigate('market-prices')}
              className="text-xs font-semibold text-[#1B5E20] hover:underline"
            >
              Compare All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredProducts.map((prod) => {
              const rows = marketPrices.filter((mp) => mp.productId === prod.id);
              const avg = rows.length ? rows.reduce((s, r) => s + r.currentPrice, 0) / rows.length : 0;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => openProductDetail(prod.id)}
                  className="text-left border border-[#E6ECE0] rounded-xl p-3.5 hover:border-[#2E7D32] transition-colors flex items-center gap-3.5"
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-[#E6ECE0]">
                    <ResilientImage src={prod.imageUrl} alt={prod.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#5C6B57]">{prod.categoryName}</p>
                    <p className="font-display font-bold text-[#1B5E20] truncate">{prod.name}</p>
                    <p className="font-mono tabular-nums text-sm font-semibold text-[#2E7D32]">
                      {avg ? `${formatPeso(avg)} / ${prod.unit.replace('per ', '')}` : 'No data'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">Popular Crops in Bukidnon</h3>
          <div className="divide-y divide-[#E6ECE0]">
            {popularProducts.map((prod) => {
              const rows = marketPrices.filter((mp) => mp.productId === prod.id);
              const min = rows.length ? Math.min(...rows.map((r) => r.currentPrice)) : 0;
              const max = rows.length ? Math.max(...rows.map((r) => r.currentPrice)) : 0;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => openProductDetail(prod.id)}
                  className="w-full py-2.5 flex items-center justify-between text-left hover:bg-[#FAFBF8] px-2 rounded-lg transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1B5E20]">{prod.name}</p>
                    <p className="text-xs text-[#5C6B57]">{prod.categoryName} · {prod.unit}</p>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#3C3C3C]">
                    {rows.length ? `${formatPeso(min, 0)} – ${formatPeso(max, 0)}` : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recently Updated & Filtered Market Prices */}
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B5E20]">
              Current & Recently Updated Market Prices
            </h3>
            <p className="text-xs text-[#5C6B57]">Click any product row to view its full Bukidnon market comparison.</p>
          </div>
          <span className="text-xs text-[#5C6B57] tabular-nums">{filteredPrices.length} matching records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Market Location</th>
                <th className="px-4 py-3 text-right">Current Price</th>
                <th className="px-4 py-3">Movement</th>
                <th className="px-4 py-3">Data Status</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECE0]">
              {filteredPrices.slice(0, 12).map((mp) => (
                <tr
                  key={mp.id}
                  onClick={() => openProductDetail(mp.productId)}
                  className="hover:bg-[#FAFBF8] cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold text-[#1B5E20]">
                    {mp.productName}
                    <span className="block text-[11px] font-normal text-[#5C6B57]">
                      {mp.categoryName} · {mp.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#3C3C3C]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                      {mp.marketName}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#1B5E20]">
                    {formatPeso(mp.currentPrice)}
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Published Product Posts */}
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#1B5E20] flex items-center gap-2">
          <Sprout className="w-5 h-5 text-[#2E7D32]" />
          <span>Published Product Posts & Market Advisories</span>
        </h3>
        {filteredPosts.length === 0 ? (
          <p className="text-sm text-[#5C6B57]">No published posts match your active filters.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => openProductDetail(post.productId)}
                className="border border-[#DCE3D5] rounded-xl overflow-hidden hover:border-[#2E7D32] cursor-pointer transition-colors flex flex-col sm:flex-row"
              >
                <div className="sm:w-40 aspect-[4/3] sm:aspect-auto shrink-0">
                  <ResilientImage src={post.imageUrl} alt={post.productName} />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <p className="text-xs text-[#5C6B57]">
                      {post.categoryName} · {post.marketName}
                    </p>
                    <h4 className="font-display text-base font-bold text-[#1B5E20] mt-0.5">
                      {post.title}
                    </h4>
                    <p className="text-xs text-[#3C3C3C] mt-1 line-clamp-2">{post.summary}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#F0F4EC]">
                    <span className="font-mono tabular-nums text-sm font-bold text-[#1B5E20]">
                      {formatPeso(post.price)} · {post.unit}
                    </span>
                    <VerificationLabel status={post.verificationStatus} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit Suggested Market Price Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-[#1B5E20]" />
            <h3 className="font-display text-lg font-bold text-[#1B5E20]">
              Submit Suggested Market Price
            </h3>
          </div>
          <p className="text-xs text-[#5C6B57]">
            Observed a different current price at a Bukidnon public market? Submit it here for Crop Watch administrator verification.
          </p>

          {!user ? (
            <div className="p-4 rounded-xl bg-[#F5F7F2] border border-[#DCE3D5] space-y-3">
              <p className="text-sm text-[#3C3C3C]">
                Sign in with your farmer, vendor, or consumer account to submit suggested prices.
              </p>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
              >
                Go to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmission} className="space-y-4">
              {submitFeedback && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-2 ${
                    submitFeedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-[#1B5E20]'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {submitFeedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{submitFeedback.msg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Product</label>
                  <select
                    value={subProductId}
                    onChange={(e) => setSubProductId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.unit})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Bukidnon Market</label>
                  <select
                    value={subMarketId}
                    onChange={(e) => setSubMarketId(e.target.value)}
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Suggested Price (₱)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    required
                    value={suggestedPrice}
                    onChange={(e) => setSuggestedPrice(e.target.value)}
                    placeholder="75"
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
                    placeholder="70"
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
                    placeholder="82"
                    className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Observed Date</label>
                  <input
                    type="date"
                    required
                    value={observedDate}
                    onChange={(e) => setObservedDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Stall / Observation Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Morning retail stall price"
                    className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#FBC02D] text-[#1B5E20] hover:bg-[#f2b61d] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Price for Admin Approval'}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">
            My Submitted Price Reports
          </h3>
          {!user ? (
            <p className="text-sm text-[#5C6B57]">Sign in to track your submitted market price reports.</p>
          ) : mySubmissions.length === 0 ? (
            <p className="text-sm text-[#5C6B57]">You have not submitted any suggested prices yet.</p>
          ) : (
            <div className="divide-y divide-[#E6ECE0]">
              {mySubmissions.map((sub) => (
                <div key={sub.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1B5E20]">
                      {sub.productName} · {sub.marketName}
                    </p>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#1B5E20]">
                      {formatPeso(sub.suggestedPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#5C6B57]">
                    <span>Observed {formatDateShort(sub.observedDate)}</span>
                    <span
                      className={`font-semibold capitalize ${
                        sub.status === 'approved'
                          ? 'text-[#1B5E20]'
                          : sub.status === 'rejected'
                          ? 'text-red-700'
                          : 'text-[#B78B00]'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  {sub.adminNote && (
                    <p className="text-xs text-[#3C3C3C] bg-[#F5F7F2] px-2.5 py-1.5 rounded-md mt-1">
                      Admin Note: {sub.adminNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
