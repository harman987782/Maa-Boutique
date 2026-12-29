import { useState } from 'react';
import { Mail, MapPin, Phone, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../utils/api';

export default function ContactPage() {
  const { showToast } = useStore();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      showToast(res.message);
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 page-transition">
      <div className="max-w-2xl mb-10">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-2">
          Client Concierge
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#382923] mb-3">
          Contact &amp; Styling
        </h1>
        <p className="text-sm text-[#765548] leading-relaxed">
          Book a private styling appointment, request custom tailoring measurements, or reach out
          regarding an existing order.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
        <div className="lg:col-span-5 space-y-6 bg-white border border-[#EFE4D8] p-6 sm:p-8 h-fit">
          <h2 className="font-serif text-2xl text-[#382923]">Flagship Atelier</h2>
          <div className="space-y-4 text-sm text-[#765548]">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#AF8B5C] shrink-0 mt-0.5" />
              <span>14 Kala Ghoda Art Precinct, Fort, Mumbai 400001</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={18} className="text-[#AF8B5C] shrink-0" />
              <a href="tel:+912248901120" className="hover:text-[#382923]">
                +91 22 4890 1120
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={18} className="text-[#AF8B5C] shrink-0" />
              <a href="mailto:concierge@maaboutique.com" className="hover:text-[#382923]">
                concierge@maaboutique.com
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Clock size={18} className="text-[#AF8B5C] shrink-0" />
              <span>Monday – Saturday: 10:30 AM – 8:00 PM IST</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#EFE4D8] p-6 sm:p-8">
          {sent ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 size={40} className="mx-auto text-[#AF8B5C]" />
              <h3 className="font-serif text-2xl text-[#382923]">Enquiry Saved</h3>
              <p className="text-sm text-[#765548]">
                Our concierge team has logged your request and will respond within 24 business
                hours.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 px-6 py-2.5 border border-[#382923] text-xs uppercase tracking-wider text-[#382923]"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                  {errorMsg}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm focus:outline-none focus:border-[#382923]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm focus:outline-none focus:border-[#382923]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Styling appointment, sizing query, order support..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm focus:outline-none focus:border-[#382923]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm focus:outline-none focus:border-[#382923]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
