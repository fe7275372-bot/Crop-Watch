import { useMemo, useState } from 'react';
import { useCropWatch } from '../context/CropWatchContext';
import { ChartCanvas } from '../components/ChartCanvas';
import { formatPeso } from '../utils/format';

export function AnalyticsPage() {
  const { products, markets, marketPrices, priceHistory } = useCropWatch();

  const trackedProducts = useMemo(() => {
    const idsWithHistory = new Set(priceHistory.map((h) => h.productId));
    const list = products.filter((p) => idsWithHistory.has(p.id));
    return list.length ? list : products;
  }, [products, priceHistory]);

  const [selectedProductId, setSelectedProductId] = useState<string>(
    trackedProducts[0]?.id || 'prd-cabbage'
  );
  const [selectedMarketId, setSelectedMarketId] = useState<string>('all');

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const buildPeriodSeries = (period: 'daily' | 'weekly' | 'monthly') => {
    const filtered = priceHistory
      .filter(
        (h) =>
          h.productId === selectedProductId &&
          h.periodType === period &&
          (selectedMarketId === 'all' || h.marketId === selectedMarketId)
      )
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));

    const grouped = new Map<string, number[]>();
    filtered.forEach((item) => {
      const arr = grouped.get(item.recordedDate) || [];
      arr.push(item.price);
      grouped.set(item.recordedDate, arr);
    });

    const labels = Array.from(grouped.keys());
    const data = labels.map((d) => {
      const vals = grouped.get(d) || [];
      return vals.length ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)) : 0;
    });

    return { labels, data };
  };

  const dailySeries = useMemo(() => buildPeriodSeries('daily'), [priceHistory, selectedProductId, selectedMarketId]);
  const weeklySeries = useMemo(() => buildPeriodSeries('weekly'), [priceHistory, selectedProductId, selectedMarketId]);
  const monthlySeries = useMemo(() => buildPeriodSeries('monthly'), [priceHistory, selectedProductId, selectedMarketId]);

  // Product Price Comparison (average across Bukidnon markets)
  const productComparison = useMemo(() => {
    const rows = products.slice(0, 12).map((prod) => {
      const items = marketPrices.filter((mp) => mp.productId === prod.id);
      const avg = items.length ? items.reduce((s, r) => s + r.currentPrice, 0) / items.length : 0;
      return { name: prod.name, avg: Number(avg.toFixed(2)) };
    });
    return {
      labels: rows.map((r) => r.name),
      data: rows.map((r) => r.avg),
    };
  }, [products, marketPrices]);

  // Market Price Comparison for selected product
  const marketComparison = useMemo(() => {
    const rows = marketPrices
      .filter((mp) => mp.productId === selectedProductId)
      .sort((a, b) => a.currentPrice - b.currentPrice);
    return {
      labels: rows.map((r) => r.marketName.replace(' Public Market', '')),
      data: rows.map((r) => r.currentPrice),
    };
  }, [marketPrices, selectedProductId]);

  // Highest and Lowest Prices across top crops
  const highLowSeries = useMemo(() => {
    const rows = products.slice(0, 10).map((prod) => {
      const items = marketPrices.filter((mp) => mp.productId === prod.id);
      const low = items.length ? Math.min(...items.map((r) => r.minPrice)) : 0;
      const high = items.length ? Math.max(...items.map((r) => r.maxPrice)) : 0;
      return { name: prod.name, low, high };
    });
    return {
      labels: rows.map((r) => r.name),
      lows: rows.map((r) => r.low),
      highs: rows.map((r) => r.high),
    };
  }, [products, marketPrices]);

  const activePricesForProduct = marketPrices.filter((mp) => mp.productId === selectedProductId);
  const highestMarket = activePricesForProduct.length
    ? activePricesForProduct.reduce((max, cur) => (cur.currentPrice > max.currentPrice ? cur : max))
    : null;
  const lowestMarket = activePricesForProduct.length
    ? activePricesForProduct.reduce((min, cur) => (cur.currentPrice < min.currentPrice ? cur : min))
    : null;

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1B5E20]">
              Agricultural Price Analytics (₱)
            </h2>
            <p className="text-sm text-[#5C6B57] mt-1">
              Interactive Chart.js visualizations of daily, weekly, and monthly price trends, cross-market spreads, and highest/lowest recorded rates across Bukidnon.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              aria-label="Select crop for trend charts"
              className="px-3 py-2 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            >
              {trackedProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.categoryName})
                </option>
              ))}
            </select>
            <select
              value={selectedMarketId}
              onChange={(e) => setSelectedMarketId(e.target.value)}
              aria-label="Filter trend charts by market"
              className="px-3 py-2 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            >
              <option value="all">All Bukidnon Markets (Avg)</option>
              {markets.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E6ECE0]">
          <div>
            <p className="text-xs text-[#5C6B57]">Selected Crop</p>
            <p className="font-display text-lg font-bold text-[#1B5E20]">
              {selectedProduct?.name} ({selectedProduct?.unit})
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B57]">Lowest Market Price</p>
            <p className="font-mono tabular-nums text-lg font-bold text-[#2E7D32]">
              {lowestMarket ? `${formatPeso(lowestMarket.currentPrice)} · ${lowestMarket.marketName}` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B57]">Highest Market Price</p>
            <p className="font-mono tabular-nums text-lg font-bold text-[#3C3C3C]">
              {highestMarket ? `${formatPeso(highestMarket.currentPrice)} · ${highestMarket.marketName}` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Trend Charts: Daily, Weekly, Monthly */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <h3 className="font-display text-base font-bold text-[#1B5E20] mb-1">
            Daily Price Trends
          </h3>
          <p className="text-xs text-[#5C6B57] mb-4">{selectedProduct?.name} · Recent daily observations (₱)</p>
          <ChartCanvas
            type="line"
            labels={dailySeries.labels}
            height={240}
            datasets={[
              {
                label: 'Daily Price (₱)',
                data: dailySeries.data,
                borderColor: '#1B5E20',
                backgroundColor: 'rgba(27, 94, 32, 0.12)',
                fill: true,
                tension: 0.3,
              },
            ]}
          />
        </div>

        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <h3 className="font-display text-base font-bold text-[#1B5E20] mb-1">
            Weekly Price Trends
          </h3>
          <p className="text-xs text-[#5C6B57] mb-4">{selectedProduct?.name} · Weekly averages (₱)</p>
          <ChartCanvas
            type="line"
            labels={weeklySeries.labels}
            height={240}
            datasets={[
              {
                label: 'Weekly Price (₱)',
                data: weeklySeries.data,
                borderColor: '#2E7D32',
                backgroundColor: 'rgba(46, 125, 50, 0.12)',
                fill: true,
                tension: 0.3,
              },
            ]}
          />
        </div>

        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <h3 className="font-display text-base font-bold text-[#1B5E20] mb-1">
            Monthly Price Trends
          </h3>
          <p className="text-xs text-[#5C6B57] mb-4">{selectedProduct?.name} · 6-month trajectory (₱)</p>
          <ChartCanvas
            type="line"
            labels={monthlySeries.labels}
            height={240}
            datasets={[
              {
                label: 'Monthly Price (₱)',
                data: monthlySeries.data,
                borderColor: '#D97706',
                backgroundColor: 'rgba(251, 192, 45, 0.18)',
                fill: true,
                tension: 0.3,
              },
            ]}
          />
        </div>
      </div>

      {/* Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6">
          <h3 className="font-display text-lg font-bold text-[#1B5E20] mb-1">
            Product Price Comparison
          </h3>
          <p className="text-xs text-[#5C6B57] mb-4">
            Average monitored Bukidnon retail price across major commodities (₱)
          </p>
          <ChartCanvas
            type="bar"
            labels={productComparison.labels}
            height={300}
            datasets={[
              {
                label: 'Average Price (₱)',
                data: productComparison.data,
                backgroundColor: '#2E7D32',
                borderRadius: 6,
              },
            ]}
          />
        </div>

        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6">
          <h3 className="font-display text-lg font-bold text-[#1B5E20] mb-1">
            Market Price Comparison ({selectedProduct?.name})
          </h3>
          <p className="text-xs text-[#5C6B57] mb-4">
            Current price spread across Bukidnon public markets (₱)
          </p>
          <ChartCanvas
            type="bar"
            labels={marketComparison.labels}
            height={300}
            datasets={[
              {
                label: `${selectedProduct?.name || 'Crop'} Price (₱)`,
                data: marketComparison.data,
                backgroundColor: '#FBC02D',
                borderRadius: 6,
              },
            ]}
          />
        </div>
      </div>

      {/* Highest and Lowest Prices Chart */}
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6">
        <h3 className="font-display text-lg font-bold text-[#1B5E20] mb-1">
          Highest and Lowest Recorded Prices
        </h3>
        <p className="text-xs text-[#5C6B57] mb-4">
          Minimum vs. maximum monitored Philippine Peso (₱) price bounds per crop across Bukidnon
        </p>
        <ChartCanvas
          type="bar"
          labels={highLowSeries.labels}
          height={300}
          datasets={[
            {
              label: 'Lowest Price (₱)',
              data: highLowSeries.lows,
              backgroundColor: '#2E7D32',
              borderRadius: 5,
            },
            {
              label: 'Highest Price (₱)',
              data: highLowSeries.highs,
              backgroundColor: '#1B5E20',
              borderRadius: 5,
            },
          ]}
        />
      </div>
    </div>
  );
}
