import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { BUKIDNON_MUNICIPALITIES } from '../utils/format';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [municipality, setMunicipality] = useState('Malaybalay City');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, municipality, subject, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to send message.');
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white border border-[#DCE3D5] rounded-xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#2E7D32]">Bukidnon Agricultural Support</p>
          <h2 className="font-display text-2xl font-bold text-[#1B5E20] mt-1">
            Contact Crop Watch
          </h2>
          <p className="text-sm text-[#3C3C3C] mt-2 leading-relaxed">
            Have questions about market price verification, adding a Bukidnon public market, or
            requesting enumerator access? Reach out to our provincial monitoring desk.
          </p>
        </div>

        <div className="space-y-4 pt-2 border-t border-[#E6ECE0] text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#1B5E20] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1B5E20]">Provincial Monitoring Office</p>
              <p className="text-[#5C6B57]">Capitol Compound, Malaybalay City, Bukidnon 8700, Philippines</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#1B5E20] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1B5E20]">Email Desk</p>
              <p className="text-[#5C6B57]">support@cropwatch.ph</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#1B5E20] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1B5E20]">Market Information Hotline</p>
              <p className="text-[#5C6B57]">(088) 813-2241 · Mon–Sat, 6:00 AM – 4:00 PM</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-[#DCE3D5] rounded-xl p-6 sm:p-8">
        <h3 className="font-display text-xl font-bold text-[#1B5E20] mb-4">Send an Inquiry</h3>

        {submitted && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#1B5E20] flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span>Your message has been logged with the Crop Watch Bukidnon monitoring team.</span>
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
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
                placeholder="Juan Dela Cruz"
                className="w-full px-3 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="juan@example.ph"
                className="w-full px-3 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Municipality / City</label>
              <select
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              >
                {BUKIDNON_MUNICIPALITIES.map((mun) => (
                  <option key={mun} value={mun}>
                    {mun}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Market price inquiry or report"
                className="w-full px-3 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C3C3C] mb-1">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question, market observation, or feedback..."
              className="w-full px-3 py-2.5 text-sm border border-[#DCE3D5] rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B5E20] text-white hover:bg-[#2E7D32] transition-colors disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
