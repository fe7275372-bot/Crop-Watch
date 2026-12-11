import { CheckCircle2, MapPin, ShieldCheck, Sprout } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { ResilientImage } from '../components/ResilientImage';

export function AboutPage() {
  const { navigate } = useCropWatch();

  return (
    <div className="space-y-8">
      <section className="bg-white border border-[#DCE3D5] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-5">
          <p className="text-xs font-semibold text-[#2E7D32]">About Crop Watch · Bukidnon, Philippines</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B5E20] leading-tight">
            Empowering Bukidnon farmers, vendors, and consumers with transparent market information.
          </h2>
          <p className="text-base text-[#3C3C3C] leading-relaxed">
            Crop Watch is an agricultural market price monitoring system designed to provide farmers,
            consumers, and other agricultural stakeholders in Bukidnon, Philippines, with accessible
            information about vegetable, rice, corn, carrot, and banana prices. The system aims to
            improve price transparency, support informed agricultural decisions, and connect farmers
            with local market information.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('market-prices')}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors"
            >
              Explore Market Prices
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-[#DCE3D5] text-[#1B5E20] hover:bg-[#F5F7F2] transition-colors"
            >
              Contact Market Team
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[260px]">
          <ResilientImage
            src="/src/assets/images/market_bukidnon_stall_1796888190289.jpg"
            alt="Agricultural market stall in Bukidnon, Philippines"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-3">
          <Sprout className="w-7 h-7 text-[#1B5E20]" />
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">Focused Commodity Coverage</h3>
          <p className="text-sm text-[#3C3C3C] leading-relaxed">
            Focused exclusively on key Bukidnon agricultural commodities: Vegetables (cabbage, eggplant,
            tomato, sayote, squash, potato, onion, pechay), Rice, Corn, Carrots, and Bananas (Lakatan,
            Latundan, Saba).
          </p>
        </div>

        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-3">
          <MapPin className="w-7 h-7 text-[#1B5E20]" />
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">Province-Wide Market Reach</h3>
          <p className="text-sm text-[#3C3C3C] leading-relaxed">
            Tracks public markets across Malaybalay City, Valencia City, Maramag, Don Carlos, Manolo
            Fortich, Quezon, San Fernando, Impasug-ong, Sumilao, and Baungon.
          </p>
        </div>

        <div className="bg-white border border-[#DCE3D5] rounded-xl p-6 space-y-3">
          <ShieldCheck className="w-7 h-7 text-[#1B5E20]" />
          <h3 className="font-display text-lg font-bold text-[#1B5E20]">Verified Price Governance</h3>
          <p className="text-sm text-[#3C3C3C] leading-relaxed">
            Farmers and buyers can submit observed prices from local stalls, while authorized Crop Watch
            administrators review and confirm records as verified current market prices.
          </p>
        </div>
      </section>

      <section className="bg-white border border-[#DCE3D5] rounded-xl p-6 sm:p-8 space-y-4">
        <h3 className="font-display text-xl font-bold text-[#1B5E20]">How Crop Watch Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2E7D32] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> 01. Community & Enumerator Input
            </p>
            <p className="text-sm text-[#3C3C3C]">
              Registered farmers, vendors, and consumers submit observed Philippine Peso (₱) prices along
              with the market location and observation date.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2E7D32] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> 02. Administrator Review
            </p>
            <p className="text-sm text-[#3C3C3C]">
              Authorized administrators review submissions, verify prices against market desks, and publish
              confirmed updates to the official price board.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2E7D32] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> 03. Informed Decision Making
            </p>
            <p className="text-sm text-[#3C3C3C]">
              Growers decide where to sell harvest loads and consumers compare local public market rates
              using interactive Chart.js analytics.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
