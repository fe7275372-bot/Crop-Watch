import { useMemo, useState } from 'react';
import { Filter, MapPin, Search } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { formatDateShort, formatPeso } from '../utils/format';
import { PriceMovementLabel, VerificationLabel } from '../components/StatusText';

export function MarketPricesPage() {
  const { categories, markets, products, marketPrices, openProductDetail } = useCropWatch();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMarket, setSelectedMarket] = useState('all');
  const [selectedVerification, setSelectedVerification] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [compareProductId, setCompareProductId] = useState<string>('prd-cabbage');

  const filteredPrices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return marketPrices.filter((mp) => {
      if (selectedCategory !== 'all' && mp.categoryId !== selectedCategory) return false;
      if (selectedMarket !== 'all' && mp.marketId !== selectedMarket) return false;
      if (selectedVerification !== 'all' && mp.verificationStatus !== selectedVerification) return false;
      if (selectedStatus !== 'all' && mp.priceStatus !== selectedStatus) return false;
      if (
        q &&
        !mp.productName.toLowerCase().includes(q) &&
        !mp.marketName.toLowerCase().includes(q) &&
        !mp.categoryName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [marketPrices, search, selectedCategory, selectedMarket, selectedVerification, selectedStatus]);

  const comparisonRows = useMemo(() => {
    return marketPrices
      .filter((mp) => mp.productId === compareProductId)
      .sort((a, b) => a.currentPrice - b.currentPrice);
  }, [marketPrices, compareProductId]);

  const compareProduct = products.find((p) => p.id === compareProductId) || products[0];

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1B5E20]">
              Bukidnon Market Price Monitoring
            </h2>
            <p className="text-sm text-[#5C6B57] mt-1">
              Compare current retail & farmgate prices across Bukidnon public markets. Sample figures are marked DEMO DATA until confirmed by an authorized administrator.
            </p>
          </div>
          <div className="text-xs text-[#5C6B57] tabular-nums shrink-0">
            Showing <strong className="text-[#1B5E20]">{filteredPrices.length}</strong> of {marketPrices.length} records
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#5C6B57] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search crop, category, or market..."
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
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

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label="Filter by price movement"
            className="px-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
          >
            <option value="all">All Price Statuses</option>
            <option value="Price Increased">Price Increased</option>
            <option value="Price Decreased">Price Decreased</option>
            <option value="Stable Price">Stable Price</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1 p-1 bg-[#F5F7F2] rounded-lg">
            {[
              { id: 'all', label: 'All Records' },
              { id: 'VERIFIED', label: 'Verified Only' },
              { id: 'DEMO_DATA', label: 'Demo Data' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedVerification(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedVerification === tab.id
                    ? 'bg-white text-[#1B5E20] shadow-sm'
                    : 'text-[#5C6B57] hover:text-[#1B5E20]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(search || selectedCategory !== 'all' || selectedMarket !== 'all' || selectedStatus !== 'all' || selectedVerification !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setSelectedMarket('all');
                setSelectedStatus('all');
                setSelectedVerification('all');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E20] hover:underline"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Price Monitoring Table */}
      <div className="bg-white border border-[#DCE3D5] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
              <tr>
                <th className="px-4 py-3.5">Product Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Market Location</th>
                <th className="px-4 py-3.5 text-right">Current Price</th>
                <th className="px-4 py-3.5 text-right">Min Price</th>
                <th className="px-4 py-3.5 text-right">Max Price</th>
                <th className="px-4 py-3.5">Unit</th>
                <th className="px-4 py-3.5">Date Updated</th>
                <th className="px-4 py-3.5">Price Status</th>
                <th className="px-4 py-3.5">Data Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECE0]">
              {filteredPrices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-sm text-[#5C6B57]">
                    No market prices match your active filters. Try clearing one or more filters.
                  </td>
                </tr>
              ) : (
                filteredPrices.map((mp) => (
                  <tr
                    key={mp.id}
                    onClick={() => openProductDetail(mp.productId)}
                    className="hover:bg-[#FAFBF8] cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-[#1B5E20]">{mp.productName}</td>
                    <td className="px-4 py-3 text-[#5C6B57]">{mp.categoryName}</td>
                    <td className="px-4 py-3 text-[#3C3C3C]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
                        <span>{mp.marketName}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#1B5E20]">
                      {formatPeso(mp.currentPrice)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#5C6B57]">
                      {formatPeso(mp.minPrice)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#5C6B57]">
                      {formatPeso(mp.maxPrice)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5C6B57] whitespace-nowrap">{mp.unit}</td>
                    <td className="px-4 py-3 text-xs text-[#5C6B57] tabular-nums whitespace-nowrap">
                      {formatDateShort(mp.dateUpdated)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <PriceMovementLabel status={mp.priceStatus} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <VerificationLabel status={mp.verificationStatus} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cross-Market Price Comparison */}
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B5E20]">
              Cross-Market Price Comparison
            </h3>
            <p className="text-xs text-[#5C6B57] mt-0.5">
              Select a crop to compare its price spread across Bukidnon public markets from lowest to highest.
            </p>
          </div>
          <select
            value={compareProduct?.id || ''}
            onChange={(e) => setCompareProductId(e.target.value)}
            aria-label="Select product for cross-market comparison"
            className="px-3 py-2 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.categoryName})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {comparisonRows.map((row, idx) => (
            <div
              key={row.id}
              className="border border-[#E6ECE0] rounded-xl p-4 flex flex-col justify-between space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-[#5C6B57]">
                    {idx === 0 ? 'Lowest Monitored Market' : `Rank #${idx + 1}`}
                  </p>
                  <h4 className="font-semibold text-sm text-[#1B5E20] mt-0.5">{row.marketName}</h4>
                </div>
                <span className="font-mono tabular-nums text-lg font-bold text-[#1B5E20]">
                  {formatPeso(row.currentPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#5C6B57] pt-2 border-t border-[#F0F4EC]">
                <span className="tabular-nums">
                  Range: {formatPeso(row.minPrice, 0)}–{formatPeso(row.maxPrice, 0)}
                </span>
                <VerificationLabel status={row.verificationStatus} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
