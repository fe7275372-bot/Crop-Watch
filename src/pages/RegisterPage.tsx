import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { BUKIDNON_MUNICIPALITIES } from '../utils/format';
import { CropLogo } from '../components/CropLogo';

export function RegisterPage() {
  const { register, refreshUserSession, navigate } = useCropWatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userType, setUserType] = useState<'farmer' | 'vendor' | 'consumer'>('farmer');
  const [municipality, setMunicipality] = useState('Malaybalay City');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        userType,
        municipality,
        phone: phone.trim(),
      });
      await refreshUserSession();
      navigate('user-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-4">
      <div className="bg-white border border-[#DCE3D5] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <CropLogo className="w-10 h-10 shrink-0" />
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1B5E20]">Create User Account</h2>
            <p className="text-xs text-[#5C6B57]">
              Register as a Bukidnon farmer, market vendor, or consumer
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Roberto Baguio"
                className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Stakeholder Role</label>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value as 'farmer' | 'vendor' | 'consumer')}
                className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              >
                <option value="farmer">Farmer / Grower</option>
                <option value="vendor">Market Vendor</option>
                <option value="consumer">Consumer / Buyer</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Municipality / City (Bukidnon)</label>
              <select
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              >
                {BUKIDNON_MUNICIPALITIES.map((mun) => (
                  <option key={mun} value={mun}>
                    {mun}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Mobile Number (Optional)</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+63 9XX XXX XXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.ph"
              className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Password (min. 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Confirm Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors disabled:opacity-60"
          >
            <UserPlus className="w-4 h-4" />
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <div className="text-center text-xs text-[#5C6B57]">
          Already registered?{' '}
          <button
            type="button"
            onClick={() => navigate('login')}
            className="font-semibold text-[#1B5E20] hover:underline"
          >
            Sign in here
          </button>
        </div>
      </div>
    </div>
  );
}
