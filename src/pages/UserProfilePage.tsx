import { useState, type FormEvent } from 'react';
import { CheckCircle2, LogOut, User } from 'lucide-react';
import { useCropWatch } from '../context/CropWatchContext';
import { BUKIDNON_MUNICIPALITIES, formatDateShort } from '../utils/format';

export function UserProfilePage() {
  const { user, navigate, apiFetch, refreshUserSession, logout } = useCropWatch();

  const [name, setName] = useState(user?.name || '');
  const [municipality, setMunicipality] = useState(user?.municipality || 'Malaybalay City');
  const [phone, setPhone] = useState(user?.phone || '');
  const [userType, setUserType] = useState(user?.userType || 'farmer');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-[#DCE3D5] rounded-xl p-8 text-center space-y-4">
        <User className="w-10 h-10 text-[#1B5E20] mx-auto" />
        <h2 className="font-display text-xl font-bold text-[#1B5E20]">Sign In Required</h2>
        <p className="text-sm text-[#5C6B57]">
          Please sign in to view and edit your Crop Watch account profile.
        </p>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32]"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, municipality, phone, userType, bio }),
      });
      await refreshUserSession();
      setFeedback({ type: 'success', msg: 'Your profile has been updated.' });
    } catch (err) {
      setFeedback({ type: 'error', msg: err instanceof Error ? err.message : 'Unable to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-[#DCE3D5] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2E7D32] capitalize">
            {user.role === 'admin' ? 'System Administrator' : user.userType} · Member since {formatDateShort(user.createdAt)}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#1B5E20] mt-1">{user.name}</h2>
          <p className="text-sm text-[#5C6B57]">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#DCE3D5] text-[#3C3C3C] hover:bg-[#F5F7F2] whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#DCE3D5] rounded-2xl p-6 sm:p-8 space-y-5">
        <h3 className="font-display text-lg font-bold text-[#1B5E20]">Edit Account Details</h3>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-[#1B5E20]'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{feedback.msg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Municipality / City</label>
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
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Contact Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+63 9XX XXX XXXX"
              className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Stakeholder Type</label>
            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value as typeof userType)}
              disabled={user.role === 'admin'}
              className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20] disabled:bg-[#F5F7F2]"
            >
              {user.role === 'admin' && <option value="administrator">Administrator</option>}
              <option value="farmer">Farmer / Grower</option>
              <option value="vendor">Market Vendor</option>
              <option value="consumer">Consumer / Buyer</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">About / Farm or Market Note</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Describe your farm, stall, or agricultural focus in Bukidnon..."
            className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors disabled:opacity-60"
        >
          {saving ? 'Saving Changes...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
