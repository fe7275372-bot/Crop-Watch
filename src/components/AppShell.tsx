import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  History,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  ShieldCheck,
  Store,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useCropWatch, type PageId } from '../context/CropWatchContext';
import { CropLogo } from './CropLogo';

const PAGE_TITLES: Record<PageId, string> = {
  home: 'Home',
  about: 'About Crop Watch',
  login: 'Account Login',
  register: 'User Registration',
  'admin-dashboard': 'Admin Dashboard',
  'user-dashboard': 'User Dashboard',
  'product-management': 'Product Management',
  'market-prices': 'Market Price Monitoring',
  markets: 'Bukidnon Market Locations',
  analytics: 'Price Analytics',
  'price-history': 'Price History',
  profile: 'User Profile',
  contact: 'Contact Us',
};

export function AppShell({ children }: { children: ReactNode }) {
  const { currentPage, navigate, user, logout } = useCropWatch();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageId) => {
    navigate(page);
    setMobileOpen(false);
  };

  const publicLinks: Array<{ id: PageId; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'market-prices', label: 'Market Prices', icon: Store },
    { id: 'markets', label: 'Market Locations', icon: MapPin },
    { id: 'analytics', label: 'Price Analytics', icon: BarChart3 },
    { id: 'price-history', label: 'Price History', icon: History },
    { id: 'about', label: 'About Crop Watch', icon: Info },
    { id: 'contact', label: 'Contact', icon: Mail },
  ];

  const accountLinks: Array<{ id: PageId; label: string; icon: typeof Home }> = user
    ? user.role === 'admin'
      ? [
          { id: 'admin-dashboard', label: 'Admin Dashboard', icon: ShieldCheck },
          { id: 'product-management', label: 'Product Management', icon: Package },
          { id: 'user-dashboard', label: 'Market Feed View', icon: LayoutDashboard },
          { id: 'profile', label: 'My Profile', icon: User },
        ]
      : [
          { id: 'user-dashboard', label: 'User Dashboard', icon: LayoutDashboard },
          { id: 'profile', label: 'User Profile', icon: User },
        ]
    : [
        { id: 'login', label: 'Login', icon: LogIn },
        { id: 'register', label: 'Register', icon: UserPlus },
      ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#DCE3D5]">
      <div className="px-5 py-4 border-b border-[#DCE3D5] flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E20] rounded-lg"
        >
          <CropLogo className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <span className="block font-display text-lg font-bold tracking-tight text-[#1B5E20] leading-none">
              CROP WATCH
            </span>
            <span className="block text-[11px] font-medium text-[#5C6B57] mt-1 truncate">
              Bukidnon Market Monitor
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#3C3C3C] hover:bg-[#F5F7F2]"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Main navigation">
        <div>
          <p className="px-3 mb-2 text-xs font-semibold text-[#5C6B57]">
            Market Monitoring
          </p>
          <ul className="space-y-1">
            {publicLinks.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1B5E20] text-white'
                        : 'text-[#3C3C3C] hover:bg-[#EFF4EA] hover:text-[#1B5E20]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pt-4 border-t border-[#E6ECE0]">
          <p className="px-3 mb-2 text-xs font-semibold text-[#5C6B57]">
            {user ? (user.role === 'admin' ? 'Administration' : 'Member Workspace') : 'Account Access'}
          </p>
          <ul className="space-y-1">
            {accountLinks.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1B5E20] text-white'
                        : 'text-[#3C3C3C] hover:bg-[#EFF4EA] hover:text-[#1B5E20]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="p-4 border-t border-[#DCE3D5] bg-[#FAFBF8]">
        {user ? (
          <div className="space-y-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#3C3C3C] truncate">{user.name}</p>
              <p className="text-xs text-[#5C6B57] capitalize truncate">
                {user.role === 'admin' ? 'Administrator' : user.userType} · {user.municipality}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#3C3C3C] bg-white border border-[#DCE3D5] hover:bg-[#F5F7F2] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div className="text-xs text-[#5C6B57] leading-relaxed">
            Bukidnon Agricultural Market Price Transparency Portal
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7F2] text-[#3C3C3C]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#DCE3D5] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#3C3C3C] hover:bg-[#F5F7F2] min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#5C6B57] font-medium whitespace-nowrap">
                Bukidnon, Philippines
              </span>
              <span className="hidden sm:inline text-[#9AA894]" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base sm:text-lg font-semibold text-[#1B5E20] truncate">
                {PAGE_TITLES[currentPage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => navigate(user.role === 'admin' ? 'admin-dashboard' : 'user-dashboard')}
                className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
              >
                {user.role === 'admin' ? 'Admin Dashboard' : 'My Dashboard'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1360px] w-full mx-auto">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-[#DCE3D5] px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C6B57]">
            <div>
              <p className="font-semibold text-[#1B5E20]">
                Crop Watch – Bukidnon Agricultural Market Price Monitoring System
              </p>
              <p className="mt-0.5">
                Vegetables · Rice · Corn · Carrots · Bananas · Bukidnon, Philippines
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button type="button" onClick={() => navigate('market-prices')} className="hover:text-[#1B5E20]">
                Market Prices
              </button>
              <button type="button" onClick={() => navigate('analytics')} className="hover:text-[#1B5E20]">
                Analytics
              </button>
              <button type="button" onClick={() => navigate('about')} className="hover:text-[#1B5E20]">
                About
              </button>
              <button type="button" onClick={() => navigate('contact')} className="hover:text-[#1B5E20]">
                Contact
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
