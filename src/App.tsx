import { CropWatchProvider, useCropWatch } from './context/CropWatchContext';
import { AppShell } from './components/AppShell';
import { ProductDetailModal } from './components/ProductDetailModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { ProductManagementPage } from './pages/ProductManagementPage';
import { MarketPricesPage } from './pages/MarketPricesPage';
import { MarketLocationsPage } from './pages/MarketLocationsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PriceHistoryPage } from './pages/PriceHistoryPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { ContactPage } from './pages/ContactPage';

function CropWatchRouter() {
  const { currentPage, loading, error, refreshPublic } = useCropWatch();

  if (loading) {
    return (
      <div className="space-y-4 py-8">
        <div className="h-44 bg-white border border-[#DCE3D5] rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-24 bg-white border border-[#DCE3D5] rounded-xl animate-pulse" />
          <div className="h-24 bg-white border border-[#DCE3D5] rounded-xl animate-pulse" />
          <div className="h-24 bg-white border border-[#DCE3D5] rounded-xl animate-pulse" />
          <div className="h-24 bg-white border border-[#DCE3D5] rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-4">
        <h2 className="font-display text-xl font-bold text-red-800">Unable to Load Market Data</h2>
        <p className="text-sm text-[#3C3C3C]">{error}</p>
        <button
          type="button"
          onClick={() => refreshPublic()}
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  switch (currentPage) {
    case 'home':
      return <HomePage />;
    case 'about':
      return <AboutPage />;
    case 'login':
      return <LoginPage />;
    case 'register':
      return <RegisterPage />;
    case 'admin-dashboard':
      return <AdminDashboardPage />;
    case 'user-dashboard':
      return <UserDashboardPage />;
    case 'product-management':
      return <ProductManagementPage />;
    case 'market-prices':
      return <MarketPricesPage />;
    case 'markets':
      return <MarketLocationsPage />;
    case 'analytics':
      return <AnalyticsPage />;
    case 'price-history':
      return <PriceHistoryPage />;
    case 'profile':
      return <UserProfilePage />;
    case 'contact':
      return <ContactPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <CropWatchProvider>
      <AppShell>
        <CropWatchRouter />
      </AppShell>
      <ProductDetailModal />
    </CropWatchProvider>
  );
}
