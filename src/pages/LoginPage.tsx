import { useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, User } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { CropLogo } from '../components/CropLogo';

export function LoginPage() {
  const { login, refreshUserSession, navigate } = useCropWatch();

  const [portal, setPortal] = useState<'user' | 'admin'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setLoading(true);
    try {
      const loggedIn = await login(email.trim(), password, portal);
      await refreshUserSession();
      navigate(loggedIn.role === 'admin' ? 'admin-dashboard' : 'user-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (type: 'farmer' | 'buyer' | 'admin') => {
    setError(null);
    if (type === 'admin') {
      setPortal('admin');
      setEmail('admin@cropwatch.ph');
      setPassword('Admin@CropWatch2026');
    } else if (type === 'farmer') {
      setPortal('user');
      setEmail('farmer@cropwatch.ph');
      setPassword('Farmer@CropWatch2026');
    } else {
      setPortal('user');
      setEmail('buyer@cropwatch.ph');
      setPassword('Buyer@CropWatch2026');
    }
  };

  return (
    <div className="max-w-lg mx-auto py-4">
      <div className="bg-white border border-[#DCE3D5] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <CropLogo className="w-10 h-10 shrink-0" />
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1B5E20]">Sign In to Crop Watch</h2>
            <p className="text-xs text-[#5C6B57]">
              Bukidnon Agricultural Market Price Monitoring System
            </p>
          </div>
        </div>

        {/* Role Portal Selector */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F7F2] rounded-lg">
          <button
            type="button"
            onClick={() => {
              setPortal('user');
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
              portal === 'user'
                ? 'bg-white text-[#1B5E20] shadow-sm'
                : 'text-[#5C6B57] hover:text-[#1B5E20]'
            }`}
          >
            <User className="w-4 h-4" />
            <span>User Login</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPortal('admin');
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
              portal === 'admin'
                ? 'bg-white text-[#1B5E20] shadow-sm'
                : 'text-[#5C6B57] hover:text-[#1B5E20]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Login</span>
          </button>
        </div>

        <p className="text-xs text-[#5C6B57]">
          {portal === 'admin'
            ? 'Authorized market administrators can manage products, verify market prices, approve price submissions, and oversee Bukidnon market locations.'
            : 'Farmers, vendors, and consumers can monitor prices, inspect market comparisons, and submit suggested market prices for review.'}
        </p>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={portal === 'admin' ? 'admin@cropwatch.ph' : 'farmer@cropwatch.ph'}
              className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? 'Signing In...' : portal === 'admin' ? 'Sign In as Administrator' : 'Sign In'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6ECE0] space-y-3">
          <p className="text-xs font-semibold text-[#5C6B57]">
            Demo Evaluation Accounts (Authenticated via scrypt password hashes):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('farmer')}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-[#F5F7F2] text-[#1B5E20] hover:bg-[#E7EFE1] transition-colors"
            >
              Sample Farmer
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('buyer')}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-[#F5F7F2] text-[#1B5E20] hover:bg-[#E7EFE1] transition-colors"
            >
              Sample Consumer
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('admin')}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-[#FFF8E1] text-[#7A5C00] hover:bg-[#FDEFC3] transition-colors"
            >
              Sample Admin
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-[#5C6B57] pt-2">
          Need a new farmer, vendor, or buyer account?{' '}
          <button
            type="button"
            onClick={() => navigate('register')}
            className="font-semibold text-[#1B5E20] hover:underline"
          >
            Register here
          </button>
        </div>
      </div>
    </div>
  );
}
