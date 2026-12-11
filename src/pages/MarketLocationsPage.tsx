import { useState, type FormEvent } from 'react';
import { Calendar, Edit3, MapPin, Phone, Plus, Trash2 } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import type { Market } from '../types';
import { BUKIDNON_MUNICIPALITIES, formatPeso } from '../utils/format';
import { ResilientImage } from '../components/ResilientImage';
import { VerificationLabel } from '../components/StatusText';

export function MarketLocationsPage() {
  const { markets, marketPrices, user, apiFetch, refreshPublic, refreshAdminData, openProductDetail } =
    useCropWatch();

  const [selectedMarketId, setSelectedMarketId] = useState<string>(markets[0]?.id || 'mkt-malaybalay');
  const [editingMarket, setEditingMarket] = useState<Market | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [municipality, setMunicipality] = useState('Malaybalay City');
  const [address, setAddress] = useState('');
  const [marketDays, setMarketDays] = useState('Daily');
  const [contactInfo, setContactInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const isAdmin = user?.role === 'admin';
  const activeMarket = markets.find((m) => m.id === selectedMarketId) || markets[0];
  const activeMarketPrices = activeMarket
    ? marketPrices.filter((mp) => mp.marketId === activeMarket.id)
    : [];

  const openCreateForm = () => {
    setEditingMarket(null);
    setName('');
    setMunicipality('Malaybalay City');
    setAddress('');
    setMarketDays('Daily');
    setContactInfo('');
    setShowForm(true);
    setFeedback(null);
  };

  const openEditForm = (m: Market) => {
    setEditingMarket(m);
    setName(m.name);
    setMunicipality(m.municipality);
    setAddress(m.address);
    setMarketDays(m.marketDays);
    setContactInfo(m.contactInfo);
    setShowForm(true);
    setFeedback(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !municipality.trim()) {
      setFeedback({ type: 'error', msg: 'Market name and municipality are required.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      if (editingMarket) {
        await apiFetch(`/api/admin/markets/${editingMarket.id}`, {
          method: 'PUT',
          body: JSON.stringify({ name, municipality, address, marketDays, contactInfo }),
        });
        setFeedback({ type: 'success', msg: 'Market location updated.' });
      } else {
        const res = await apiFetch<{ market: Market }>('/api/admin/markets', {
          method: 'POST',
          body: JSON.stringify({ name, municipality, address, marketDays, contactInfo }),
        });
        setSelectedMarketId(res.market.id);
        setFeedback({ type: 'success', msg: 'New Bukidnon market location added.' });
      }
      await refreshPublic();
      await refreshAdminData();
      setShowForm(false);
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (m: Market) => {
    setFeedback(null);
    try {
      await apiFetch(`/api/admin/markets/${m.id}`, { method: 'DELETE' });
      await refreshPublic();
      await refreshAdminData();
      setFeedback({ type: 'success', msg: `Removed ${m.name}.` });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#DCE3D5] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#2E7D32]">Bukidnon Province Public Markets</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B5E20] mt-1">
              Monitored Market Locations in Bukidnon
            </h2>
            <p className="text-sm text-[#3C3C3C] mt-2 leading-relaxed">
              Select any municipal or city public market in Bukidnon to inspect its current monitored prices,
              market schedule, and agricultural produce coverage.
            </p>
          </div>
          {isAdmin && (
            <div>
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Market Location</span>
              </button>
            </div>
          )}
        </div>
        <div className="lg:col-span-5 min-h-[200px]">
          <ResilientImage
            src="/src/assets/images/market_bukidnon_stall_1796888190289.jpg"
            alt="Bukidnon public agricultural market stall"
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-[#1B5E20]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {showForm && isAdmin && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4"
        >
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">
            {editingMarket ? `Edit ${editingMarket.name}` : 'Add Bukidnon Market Location'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Market Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Lantapan Public Market"
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Municipality / City</label>
              <select
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              >
                {BUKIDNON_MUNICIPALITIES.map((mun) => (
                  <option key={mun} value={mun}>
                    {mun}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Street / Barangay Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Poblacion, Bukidnon"
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Market Days</label>
              <input
                type="text"
                value={marketDays}
                onChange={(e) => setMarketDays(e.target.value)}
                placeholder="Daily (Peak: Wed & Sat)"
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Contact / Market Desk Info</label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Municipal Market Office"
                className="w-full px-3 py-2 text-sm border border-[#DCE3D5] rounded-lg"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Market Location'}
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

      {/* Market Directory Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {markets.map((mkt) => {
          const itemCount = marketPrices.filter((mp) => mp.marketId === mkt.id).length;
          const isSelected = activeMarket?.id === mkt.id;
          return (
            <div
              key={mkt.id}
              onClick={() => setSelectedMarketId(mkt.id)}
              className={`bg-white border rounded-xl p-5 cursor-pointer transition-colors flex flex-col justify-between space-y-3 ${
                isSelected ? 'border-[#1B5E20] ring-1 ring-[#1B5E20]' : 'border-[#DCE3D5] hover:border-[#2E7D32]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#1B5E20]">{mkt.name}</h3>
                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openEditForm(mkt)}
                        className="p-1.5 rounded-md text-[#5C6B57] hover:bg-[#F5F7F2] hover:text-[#1B5E20]"
                        aria-label={`Edit ${mkt.name}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(mkt)}
                        className="p-1.5 rounded-md text-[#5C6B57] hover:bg-red-50 hover:text-red-700"
                        aria-label={`Delete ${mkt.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-[#5C6B57] mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
                  <span>{mkt.address}</span>
                </p>
                <p className="text-xs text-[#5C6B57] mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
                  <span>{mkt.marketDays}</span>
                </p>
                <p className="text-xs text-[#5C6B57] mt-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
                  <span>{mkt.contactInfo}</span>
                </p>
              </div>
              <div className="pt-3 border-t border-[#E6ECE0] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#2E7D32] tabular-nums">
                  {itemCount} monitored price entries
                </span>
                <span className="font-medium text-[#1B5E20]">View Prices →</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Market Price List */}
      {activeMarket && (
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1B5E20]">
                Active Price Board: {activeMarket.name}
              </h3>
              <p className="text-xs text-[#5C6B57]">
                {activeMarket.municipality}, {activeMarket.province} · {activeMarket.marketDays}
              </p>
            </div>
          </div>

          {activeMarketPrices.length === 0 ? (
            <p className="text-sm text-[#5C6B57]">No price records logged for this market yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Current Price</th>
                    <th className="px-4 py-3 text-right">Range</th>
                    <th className="px-4 py-3">Unit</th>
                    <th className="px-4 py-3">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE0]">
                  {activeMarketPrices.map((mp) => (
                    <tr
                      key={mp.id}
                      onClick={() => openProductDetail(mp.productId)}
                      className="hover:bg-[#FAFBF8] cursor-pointer"
                    >
                      <td className="px-4 py-3 font-semibold text-[#1B5E20]">{mp.productName}</td>
                      <td className="px-4 py-3 text-[#5C6B57]">{mp.categoryName}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#1B5E20]">
                        {formatPeso(mp.currentPrice)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#5C6B57]">
                        {formatPeso(mp.minPrice, 0)} – {formatPeso(mp.maxPrice, 0)}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5C6B57]">{mp.unit}</td>
                      <td className="px-4 py-3">
                        <VerificationLabel status={mp.verificationStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
