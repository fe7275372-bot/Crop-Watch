import { useMemo } from 'react';
import { ArrowRight, MapPin, Search, ShieldCheck, Sprout, TrendingUp } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { formatDateShort, formatPeso } from '../utils/format';
import { ResilientImage } from '../components/ResilientImage';
import { PriceMovementLabel, VerificationLabel } from '../components/StatusText';

export function HomePage() {
  const {
    navigate,
    categories,
    markets,
    products,
    marketPrices,
    productPosts,
    openProductDetail,
    user,
  } = useCropWatch();

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured && p.isAvailable).slice(0, 6),
    [products]
  );

  const recentPrices = useMemo(() => marketPrices.slice(0, 8), [marketPrices]);

  const productAvgMap = useMemo(() => {
    const map = new Map<string, { avg: number; min: number; max: number; count: number; status: 'DEMO_DATA' | 'VERIFIED' }>();
    products.forEach((prod) => {
      const rows = marketPrices.filter((mp) => mp.productId === prod.id);
      if (rows.length > 0) {
        const avg = rows.reduce((s, r) => s + r.currentPrice, 0) / rows.length;
        const min = Math.min(...rows.map((r) => r.currentPrice));
        const max = Math.max(...rows.map((r) => r.currentPrice));
        const hasVerified = rows.some((r) => r.verificationStatus === 'VERIFIED');
        map.set(prod.id, {
          avg,
          min,
          max,
          count: rows.length,
          status: hasVerified ? 'VERIFIED' : 'DEMO_DATA',
        });
      }
    });
    return map;
  }, [products, marketPrices]);

  const verifiedCount = useMemo(
    () => marketPrices.filter((mp) => mp.verificationStatus === 'VERIFIED').length,
    [marketPrices]
  );

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-[#DCE3D5] rounded-2xl overflow-hidden">
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#2E7D32]">
              Bukidnon, Philippines · Public Agricultural Market Portal
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B5E20] leading-tight">
              Transparent agricultural market prices across Bukidnon.
            </h2>
            <p className="text-base text-[#3C3C3C] leading-relaxed max-w-xl">
              Monitor daily farmgate and public market price movements for Vegetables, Rice, Corn,
              Carrots, and Bananas across 10+ municipalities in Bukidnon.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('market-prices')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span>Monitor Market Prices</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(user ? (user.role === 'admin' ? 'admin-dashboard' : 'user-dashboard') : 'register')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#FBC02D] text-[#1B5E20] hover:bg-[#f2b61d] transition-colors whitespace-nowrap"
            >
              <span>{user ? 'Open Dashboard' : 'Create Farmer / Buyer Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 min-h-[260px] lg:min-h-[380px] relative">
          <ResilientImage
            src="/src/assets/images/hero_bukidnon_farmland_1796888187816.jpg"
            alt="Highland vegetable and corn terraces in Bukidnon, Philippines"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end p-6">
            <p className="text-sm text-white font-medium">
              Serving farmers, market vendors, consumers, and agricultural offices in Bukidnon.
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Monitored Crops</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">
            {products.length}
          </p>
          <p className="text-xs text-[#5C6B57] mt-1">Across 5 core categories</p>
        </div>
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Bukidnon Markets</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">
            {markets.length}
          </p>
          <p className="text-xs text-[#5C6B57] mt-1">Municipal public markets</p>
        </div>
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Monitored Price Entries</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">
            {marketPrices.length}
          </p>
          <p className="text-xs text-[#5C6B57] mt-1">Philippine Peso (₱) records</p>
        </div>
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5C6B57]">Admin Verified Prices</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#1B5E20] mt-1">
            {verifiedCount}
          </p>
          <p className="text-xs text-[#5C6B57] mt-1">
            {verifiedCount === 0 ? 'Initial records labeled DEMO DATA' : 'Confirmed by authorized admin'}
          </p>
        </div>
      </section>

      {/* Data Transparency Notice */}
      <section className="bg-white border border-[#DCE3D5] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1B5E20] shrink-0 mt-0.5" />
          <div className="text-sm text-[#3C3C3C]">
            <span className="font-semibold text-[#1B5E20]">Price Verification Standard: </span>
            Sample Philippine peso (₱) figures included for system demonstration are clearly marked{' '}
            <strong className="text-[#7A5C00]">DEMO DATA</strong>. Only prices entered or approved by an authorized
            Crop Watch administrator display as{' '}
            <strong className="text-[#1B5E20]">VERIFIED CURRENT MARKET PRICE</strong>.
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('analytics')}
          className="text-xs font-semibold text-[#1B5E20] hover:underline whitespace-nowrap shrink-0"
        >
          View Price Charts →
        </button>
      </section>

      {/* 5 Core Crop Categories */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1B5E20]">
              Core Agricultural Categories
            </h3>
            <p className="text-sm text-[#5C6B57] mt-1">
              Crop Watch focuses exclusively on Bukidnon&apos;s essential staple crops and produce.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('market-prices')}
            className="text-sm font-semibold text-[#1B5E20] hover:underline whitespace-nowrap"
          >
            Browse All Prices
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('market-prices')}
                className="group text-left bg-white border border-[#DCE3D5] rounded-xl overflow-hidden hover:border-[#2E7D32] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ResilientImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-display text-base font-bold text-[#1B5E20]">{cat.name}</h4>
                    <p className="text-xs text-[#5C6B57] mt-1 line-clamp-2">{cat.description}</p>
                  </div>
                  <p className="text-xs font-semibold text-[#2E7D32] mt-3 tabular-nums">
                    {count} {count === 1 ? 'variety' : 'varieties'} monitored
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Agricultural Products */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1B5E20]">
              Featured Bukidnon Produce
            </h3>
            <p className="text-sm text-[#5C6B57] mt-1">
              Click any crop to inspect market-by-market prices and historical trends.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('market-prices')}
            className="text-sm font-semibold text-[#1B5E20] hover:underline whitespace-nowrap"
          >
            Compare Markets →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredProducts.map((prod) => {
            const stats = productAvgMap.get(prod.id);
            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => openProductDetail(prod.id)}
                className="text-left bg-white border border-[#DCE3D5] rounded-xl p-5 hover:border-[#2E7D32] transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#E6ECE0] shrink-0">
                    <ResilientImage src={prod.imageUrl} alt={prod.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#5C6B57]">
                      {prod.categoryName} · {prod.unit}
                    </p>
                    <h4 className="font-display text-lg font-bold text-[#1B5E20] truncate mt-0.5">
                      {prod.name}
                    </h4>
                    <p className="text-xs text-[#3C3C3C] line-clamp-2 mt-1">
                      {prod.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E6ECE0] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#5C6B57]">Avg. Market Price</p>
                    <p className="font-mono tabular-nums text-lg font-bold text-[#1B5E20]">
                      {stats ? formatPeso(stats.avg) : '—'}
                    </p>
                  </div>
                  <div className="text-right">
                    {stats && <VerificationLabel status={stats.status} />}
                    <p className="text-xs text-[#5C6B57] mt-0.5 tabular-nums">
                      {stats ? `${stats.count} markets` : 'No listings'}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Published Market Bulletins & Recent Prices Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-bold text-[#1B5E20] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#2E7D32]" />
              <span>Recently Updated Market Prices</span>
            </h3>
            <button
              type="button"
              onClick={() => navigate('market-prices')}
              className="text-xs font-semibold text-[#1B5E20] hover:underline"
            >
              Full Price Table
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[#5C6B57] border-b border-[#DCE3D5]">
                <tr>
                  <th className="py-2.5 pr-3">Product</th>
                  <th className="py-2.5 pr-3">Market</th>
                  <th className="py-2.5 pr-3 text-right">Price</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6ECE0]">
                {recentPrices.map((mp) => (
                  <tr
                    key={mp.id}
                    onClick={() => openProductDetail(mp.productId)}
                    className="hover:bg-[#FAFBF8] cursor-pointer"
                  >
                    <td className="py-3 pr-3 font-medium text-[#1B5E20]">
                      {mp.productName}
                      <span className="block text-[11px] font-normal text-[#5C6B57]">
                        {mp.categoryName} · {mp.unit}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-xs text-[#3C3C3C]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
                        {mp.marketName}
                      </span>
                      <span className="block mt-0.5">
                        <VerificationLabel status={mp.verificationStatus} />
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums font-bold text-[#1B5E20]">
                      {formatPeso(mp.currentPrice)}
                    </td>
                    <td className="py-3">
                      <PriceMovementLabel status={mp.priceStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-bold text-[#1B5E20] flex items-center gap-2">
              <Sprout className="w-5 h-5 text-[#2E7D32]" />
              <span>Market Bulletins & Posts</span>
            </h3>
            <button
              type="button"
              onClick={() => navigate('user-dashboard')}
              className="text-xs font-semibold text-[#1B5E20] hover:underline"
            >
              Browse All
            </button>
          </div>

          <div className="space-y-4">
            {productPosts.slice(0, 3).map((post) => (
              <div
                key={post.id}
                onClick={() => openProductDetail(post.productId)}
                className="border border-[#E6ECE0] rounded-xl p-4 hover:border-[#2E7D32] cursor-pointer transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#5C6B57]">
                  <span>{post.categoryName} · {post.marketName}</span>
                  <span className="tabular-nums">{formatDateShort(post.updatedAt)}</span>
                </div>
                <h4 className="font-display text-sm font-bold text-[#1B5E20] leading-snug">
                  {post.title}
                </h4>
                <p className="text-xs text-[#3C3C3C] line-clamp-2">{post.summary}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono tabular-nums text-sm font-bold text-[#1B5E20]">
                    {formatPeso(post.price)} / {post.unit.replace('per ', '')}
                  </span>
                  <VerificationLabel status={post.verificationStatus} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
