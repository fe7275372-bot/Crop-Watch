import { useMemo } from 'react';
import { MapPin, X } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { formatDateShort, formatPeso } from '../utils/format';
import { ChartCanvas } from './ChartCanvas';
import { ResilientImage } from './ResilientImage';
import { PriceMovementLabel, VerificationLabel } from './StatusText';

export function ProductDetailModal() {
  const {
    selectedProductId,
    closeProductDetail,
    products,
    marketPrices,
    priceHistory,
    user,
    navigate,
  } = useCropWatch();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const productPrices = useMemo(
    () =>
      selectedProductId
        ? marketPrices.filter((mp) => mp.productId === selectedProductId)
        : [],
    [marketPrices, selectedProductId]
  );

  const chartSeries = useMemo(() => {
    if (!selectedProductId) return { labels: [], data: [] };
    const entries = priceHistory
      .filter((h) => h.productId === selectedProductId && h.periodType === 'daily')
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));

    const byDate = new Map<string, number[]>();
    entries.forEach((e) => {
      const list = byDate.get(e.recordedDate) || [];
      list.push(e.price);
      byDate.set(e.recordedDate, list);
    });

    const labels = Array.from(byDate.keys());
    const data = labels.map((d) => {
      const arr = byDate.get(d) || [];
      return arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 0;
    });
    return { labels, data };
  }, [priceHistory, selectedProductId]);

  if (!product) return null;

  const avgPrice = productPrices.length
    ? productPrices.reduce((sum, p) => sum + p.currentPrice, 0) / productPrices.length
    : 0;
  const lowestPrice = productPrices.length
    ? Math.min(...productPrices.map((p) => p.currentPrice))
    : 0;
  const highestPrice = productPrices.length
    ? Math.max(...productPrices.map((p) => p.currentPrice))
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div className="bg-white border border-[#DCE3D5] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 z-10 bg-white border-b border-[#E6ECE0] px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#5C6B57]">
              {product.categoryName} · {product.unit} · {product.isAvailable ? 'Available' : 'Currently Unavailable'}
            </p>
            <h2 id="product-detail-title" className="font-display text-xl font-bold text-[#1B5E20] truncate">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeProductDetail}
            className="p-2 rounded-lg text-[#3C3C3C] hover:bg-[#F5F7F2]"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#DCE3D5]">
              <ResilientImage
                src={product.imageUrl}
                alt={product.name}
                fallbackLabel={product.name}
              />
            </div>

            <div className="md:col-span-2 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-sm text-[#3C3C3C] leading-relaxed">
                  {product.description || 'Agricultural commodity monitored across Bukidnon public markets.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E6ECE0]">
                <div>
                  <p className="text-xs text-[#5C6B57]">Bukidnon Average</p>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#1B5E20]">
                    {formatPeso(avgPrice)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5C6B57]">Lowest Monitored</p>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#2E7D32]">
                    {formatPeso(lowestPrice)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5C6B57]">Highest Monitored</p>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#3C3C3C]">
                    {formatPeso(highestPrice)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {chartSeries.labels.length > 0 && (
            <div className="border-t border-[#E6ECE0] pt-6">
              <h3 className="font-display text-base font-semibold text-[#1B5E20] mb-3">
                Recent Average Price Trend ({product.unit})
              </h3>
              <ChartCanvas
                type="line"
                labels={chartSeries.labels}
                height={220}
                datasets={[
                  {
                    label: `${product.name} Average (₱)`,
                    data: chartSeries.data,
                    borderColor: '#1B5E20',
                    backgroundColor: 'rgba(46, 125, 50, 0.12)',
                    fill: true,
                    tension: 0.3,
                  },
                ]}
              />
            </div>
          )}

          <div className="border-t border-[#E6ECE0] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="font-display text-base font-semibold text-[#1B5E20]">
                Prices Across Bukidnon Public Markets ({productPrices.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  closeProductDetail();
                  navigate(user ? (user.role === 'admin' ? 'admin-dashboard' : 'user-dashboard') : 'login');
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#FBC02D] text-[#1B5E20] hover:bg-[#f2b61d] transition-colors"
              >
                {user?.role === 'admin' ? 'Update Price in Admin' : 'Suggest Market Price'}
              </button>
            </div>

            {productPrices.length === 0 ? (
              <p className="text-sm text-[#5C6B57]">No market price entries recorded yet for this item.</p>
            ) : (
              <div className="overflow-x-auto border border-[#DCE3D5] rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
                    <tr>
                      <th className="px-4 py-3">Market Location</th>
                      <th className="px-4 py-3 text-right">Current Price</th>
                      <th className="px-4 py-3 text-right">Min – Max</th>
                      <th className="px-4 py-3">Price Status</th>
                      <th className="px-4 py-3">Verification</th>
                      <th className="px-4 py-3">Date Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6ECE0]">
                    {productPrices.map((mp) => (
                      <tr key={mp.id} className="hover:bg-[#FAFBF8]">
                        <td className="px-4 py-3 font-medium text-[#3C3C3C]">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                            {mp.marketName}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#1B5E20]">
                          {formatPeso(mp.currentPrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-[#5C6B57]">
                          {formatPeso(mp.minPrice, 0)} – {formatPeso(mp.maxPrice, 0)}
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
