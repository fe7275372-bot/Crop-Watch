import { useMemo, useState } from 'react';
import { History } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { formatDateShort, formatPeso } from '../utils/format';
import { VerificationLabel } from '../components/StatusText';
import { ChartCanvas } from '../components/ChartCanvas';

export function PriceHistoryPage() {
  const { products, markets, priceHistory } = useCropWatch();

  const [productId, setProductId] = useState('all');
  const [marketId, setMarketId] = useState('all');
  const [periodType, setPeriodType] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all');

  const filteredHistory = useMemo(() => {
    return priceHistory
      .filter((h) => {
        if (productId !== 'all' && h.productId !== productId) return false;
        if (marketId !== 'all' && h.marketId !== marketId) return false;
        if (periodType !== 'all' && h.periodType !== periodType) return false;
        return true;
      })
      .sort((a, b) => b.recordedDate.localeCompare(a.recordedDate));
  }, [priceHistory, productId, marketId, periodType]);

  const chartData = useMemo(() => {
    const sample = filteredHistory
      .slice()
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
    const byDate = new Map<string, number[]>();
    sample.forEach((row) => {
      const arr = byDate.get(row.recordedDate) || [];
      arr.push(row.price);
      byDate.set(row.recordedDate, arr);
    });
    const labels = Array.from(byDate.keys()).slice(-15);
    const data = labels.map((d) => {
      const arr = byDate.get(d) || [];
      return arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 0;
    });
    return { labels, data };
  }, [filteredHistory]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1B5E20] flex items-center gap-2">
              <History className="w-6 h-6 text-[#2E7D32]" />
              <span>Historical Price Log</span>
            </h2>
            <p className="text-sm text-[#5C6B57] mt-1">
              Inspect recorded daily, weekly, and monthly price logs across Bukidnon public markets.
            </p>
          </div>
          <span className="text-xs text-[#5C6B57] tabular-nums">
            {filteredHistory.length} historical entries
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            aria-label="Filter history by crop"
            className="px-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg"
          >
            <option value="all">All Agricultural Products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.categoryName})
              </option>
            ))}
          </select>

          <select
            value={marketId}
            onChange={(e) => setMarketId(e.target.value)}
            aria-label="Filter history by market"
            className="px-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg"
          >
            <option value="all">All Bukidnon Markets</option>
            {markets.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={periodType}
            onChange={(e) => setPeriodType(e.target.value as 'all' | 'daily' | 'weekly' | 'monthly')}
            aria-label="Filter history by interval"
            className="px-3 py-2.5 text-sm bg-[#FAFBF8] border border-[#DCE3D5] rounded-lg"
          >
            <option value="all">All Intervals (Daily / Weekly / Monthly)</option>
            <option value="daily">Daily Records</option>
            <option value="weekly">Weekly Records</option>
            <option value="monthly">Monthly Records</option>
          </select>
        </div>
      </div>

      {chartData.labels.length > 0 && (
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6">
          <h3 className="font-display text-base font-bold text-[#1B5E20] mb-3">
            Filtered Average Price Trajectory (₱)
          </h3>
          <ChartCanvas
            type="line"
            labels={chartData.labels}
            height={240}
            datasets={[
              {
                label: 'Average Price (₱)',
                data: chartData.data,
                borderColor: '#1B5E20',
                backgroundColor: 'rgba(27, 94, 32, 0.12)',
                fill: true,
                tension: 0.25,
              },
            ]}
          />
        </div>
      )}

      <div className="bg-white border border-[#DCE3D5] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7F2] text-xs font-semibold text-[#3C3C3C] border-b border-[#DCE3D5]">
              <tr>
                <th className="px-4 py-3">Date Recorded</th>
                <th className="px-4 py-3">Interval</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Market Location</th>
                <th className="px-4 py-3 text-right">Recorded Price</th>
                <th className="px-4 py-3 text-right">Min – Max</th>
                <th className="px-4 py-3">Data Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECE0]">
              {filteredHistory.slice(0, 80).map((entry) => (
                <tr key={entry.id} className="hover:bg-[#FAFBF8]">
                  <td className="px-4 py-3 text-xs text-[#3C3C3C] tabular-nums whitespace-nowrap">
                    {formatDateShort(entry.recordedDate)}
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-[#5C6B57]">{entry.periodType}</td>
                  <td className="px-4 py-3 font-medium text-[#1B5E20]">
                    {entry.productName}
                    <span className="block text-[11px] font-normal text-[#5C6B57]">
                      {entry.categoryName} · {entry.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#3C3C3C]">{entry.marketName}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#1B5E20]">
                    {formatPeso(entry.price)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-xs text-[#5C6B57]">
                    {formatPeso(entry.minPrice, 0)} – {formatPeso(entry.maxPrice, 0)}
                  </td>
                  <td className="px-4 py-3">
                    <VerificationLabel status={entry.verificationStatus} />
                  </td>
                </tr>
              ))}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#5C6B57]">
                    No historical price entries match your current selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
