import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type {
  ActivityLog,
  Category,
  ContactMessage,
  Market,
  MarketPrice,
  PriceHistoryEntry,
  PriceSubmission,
  Product,
  ProductPost,
  UserProfile,
} from '../types';

export type PageId =
  | 'home'
  | 'about'
  | 'login'
  | 'register'
  | 'admin-dashboard'
  | 'user-dashboard'
  | 'product-management'
  | 'market-prices'
  | 'markets'
  | 'analytics'
  | 'price-history'
  | 'profile'
  | 'contact';

interface CropWatchContextValue {
  currentPage: PageId;
  navigate: (page: PageId) => void;
  selectedProductId: string | null;
  openProductDetail: (productId: string) => void;
  closeProductDetail: () => void;
  loading: boolean;
  error: string | null;
  user: UserProfile | null;
  token: string | null;
  categories: Category[];
  markets: Market[];
  products: Product[];
  marketPrices: MarketPrice[];
  priceHistory: PriceHistoryEntry[];
  productPosts: ProductPost[];
  adminPosts: ProductPost[];
  adminUsers: UserProfile[];
  submissions: PriceSubmission[];
  mySubmissions: PriceSubmission[];
  activityLogs: ActivityLog[];
  contactMessages: ContactMessage[];
  refreshPublic: () => Promise<void>;
  refreshUserSession: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  login: (email: string, password: string, loginPortal: 'user' | 'admin') => Promise<UserProfile>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    userType: 'farmer' | 'vendor' | 'consumer';
    municipality: string;
    phone: string;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  apiFetch: <T = unknown>(url: string, options?: RequestInit) => Promise<T>;
}

const TOKEN_KEY = 'cropwatch_session_token';

const CropWatchContext = createContext<CropWatchContextValue | null>(null);

export function CropWatchProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<UserProfile | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>([]);
  const [priceHistory, setPriceHistory] = useState<PriceHistoryEntry[]>([]);
  const [productPosts, setProductPosts] = useState<ProductPost[]>([]);

  const [adminPosts, setAdminPosts] = useState<ProductPost[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [submissions, setSubmissions] = useState<PriceSubmission[]>([]);
  const [mySubmissions, setMySubmissions] = useState<PriceSubmission[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);

  const apiFetch = useCallback(
    async <T = unknown>(url: string, options: RequestInit = {}): Promise<T> => {
      const headers = new Headers(options.headers);
      if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
      }
      const activeToken = token ?? localStorage.getItem(TOKEN_KEY);
      if (activeToken) {
        headers.set('Authorization', `Bearer ${activeToken}`);
      }
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      return data as T;
    },
    [token]
  );

  const refreshPublic = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/overview');
      if (!res.ok) throw new Error('Failed to load market monitoring records.');
      const data = await res.json();
      setCategories(data.categories || []);
      setMarkets(data.markets || []);
      setProducts(data.products || []);
      setMarketPrices(data.marketPrices || []);
      setPriceHistory(data.priceHistory || []);
      setProductPosts(data.productPosts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to Crop Watch server.');
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    const activeToken = token ?? localStorage.getItem(TOKEN_KEY);
    if (!activeToken) return;
    try {
      const data = await apiFetch<{
        users: UserProfile[];
        submissions: PriceSubmission[];
        posts: ProductPost[];
        activityLogs: ActivityLog[];
        contactMessages: ContactMessage[];
      }>('/api/admin/overview');
      setAdminUsers(data.users || []);
      setSubmissions(data.submissions || []);
      setAdminPosts(data.posts || []);
      setActivityLogs(data.activityLogs || []);
      setContactMessages(data.contactMessages || []);
    } catch {
      // Non-admin user or expired session
    }
  }, [apiFetch, token]);

  const refreshUserSession = useCallback(async () => {
    const activeToken = token ?? localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setUser(null);
      setMySubmissions([]);
      return;
    }
    try {
      const meRes = await apiFetch<{ user: UserProfile }>('/api/auth/me');
      setUser(meRes.user);
      const subRes = await apiFetch<{ submissions: PriceSubmission[] }>('/api/submissions/mine');
      setMySubmissions(subRes.submissions || []);
      if (meRes.user.role === 'admin') {
        await refreshAdminData();
      }
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
      setMySubmissions([]);
    }
  }, [apiFetch, refreshAdminData, token]);

  useEffect(() => {
    let active = true;
    async function boot() {
      setLoading(true);
      await refreshPublic();
      await refreshUserSession();
      if (active) setLoading(false);
    }
    boot();
    return () => {
      active = false;
    };
  }, [refreshPublic, refreshUserSession]);

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProductDetail = useCallback((productId: string) => {
    setSelectedProductId(productId);
  }, []);

  const closeProductDetail = useCallback(() => {
    setSelectedProductId(null);
  }, []);

  const login = useCallback(
    async (email: string, password: string, loginPortal: 'user' | 'admin'): Promise<UserProfile> => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, loginPortal }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Login failed.');
      }
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      return data.user as UserProfile;
    },
    []
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      userType: 'farmer' | 'vendor' | 'consumer';
      municipality: string;
      phone: string;
    }): Promise<UserProfile> => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      return data.user as UserProfile;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Proceed cleanly even if token already expired
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setAdminUsers([]);
    setSubmissions([]);
    setAdminPosts([]);
    setActivityLogs([]);
    setMySubmissions([]);
    navigate('home');
  }, [apiFetch, navigate]);

  return (
    <CropWatchContext.Provider
      value={{
        currentPage,
        navigate,
        selectedProductId,
        openProductDetail,
        closeProductDetail,
        loading,
        error,
        user,
        token,
        categories,
        markets,
        products,
        marketPrices,
        priceHistory,
        productPosts,
        adminPosts,
        adminUsers,
        submissions,
        mySubmissions,
        activityLogs,
        contactMessages,
        refreshPublic,
        refreshUserSession,
        refreshAdminData,
        login,
        register,
        logout,
        apiFetch,
      }}
    >
      {children}
    </CropWatchContext.Provider>
  );
}

export function useCropWatch() {
  const ctx = useContext(CropWatchContext);
  if (!ctx) throw new Error('useCropWatch must be used inside CropWatchProvider');
  return ctx;
}
