import { useState } from 'react';
import { Mail, MapPin, Phone, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ContactPage() {
  const { showToast } = useStore();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', subject: '', message: '' });
    showToast('Your inquiry has been sent to our atelier concierge.');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 page-transition">
      <div className="max-w-2xl mb-12">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-2">
          Client Concierge
        </p>
        <h1 className="font-serif text-4xl text-[#3D302B] mb-3">Contact &amp; Styling</h1>
        <p className="text-sm text-[#6E5D55] leading-relaxed">
          Book a private styling appointment, request custom tailoring measurements, or reach out
          regarding an existing order.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6 bg-[#FBF9F6] border border-[#E6DDD3] p-8">
          <h2 className="font-serif text-2xl text-[#3D302B]">Flagship Atelier</h2>
          <div className="space-y-4 text-sm text-[#6E5D55]">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#C5A477] shrink-0 mt-0.5" />
              <span>14 Kala Ghoda Art Precinct, Fort, Mumbai 400001</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={18} className="text-[#C5A477] shrink-0" />
              <span>+91 22 4890 1120</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={18} className="text-[#C5A477] shrink-0" />
              <span>concierge@maaboutique.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock size={18} className="text-[#C5A477] shrink-0" />
              <span>Monday – Saturday: 10:30 AM – 8:00 PM IST</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FBF9F6] border border-[#E6DDD3] p-8">
          {sent ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 size={40} className="mx-auto text-[#C5A477]" />
              <h3 className="font-serif text-2xl text-[#3D302B]">Message Received</h3>
              <p className="text-sm text-[#6E5D55]">
                Our concierge team will respond within 24 business hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Styling appointment, sizing query, order support..."
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#C5A477] transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
