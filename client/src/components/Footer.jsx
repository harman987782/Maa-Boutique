import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#3D302B] text-[#E8D5C4] pt-16 pb-10 border-t border-[#C5A477]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#E8D5C4]/15">
          {/* Brand Column */}
          <div className="space-y-4">
            <div>
              <h3 className="font-serif text-2xl tracking-[0.2em] text-[#F8F5F0]">
                MAA BOUTIQUE
              </h3>
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#C5A477] mt-1">
                Elegance in Every Thread
              </p>
            </div>
            <p className="text-sm text-[#E8D5C4]/80 leading-relaxed font-light">
              A contemporary women&apos;s fashion atelier blending architectural silhouettes with
              artisan textiles — crafted for effortless, enduring grace.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#instagram"
                className="w-9 h-9 rounded-full border border-[#C5A477]/40 flex items-center justify-center text-[#E8D5C4] hover:bg-[#C5A477] hover:text-[#3D302B] transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href="mailto:concierge@maaboutique.com"
                className="w-9 h-9 rounded-full border border-[#C5A477]/40 flex items-center justify-center text-[#E8D5C4] hover:bg-[#C5A477] hover:text-[#3D302B] transition-colors"
                aria-label="Email"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A477] font-medium mb-5">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm font-light">
              <li>
                <Link to="/shop?category=New+Arrivals" className="hover:text-[#F8F5F0] transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Western+Wear" className="hover:text-[#F8F5F0] transition-colors">
                  Western Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Ethnic+Wear" className="hover:text-[#F8F5F0] transition-colors">
                  Ethnic Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Dresses" className="hover:text-[#F8F5F0] transition-colors">
                  Dresses
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Co-ord+Sets" className="hover:text-[#F8F5F0] transition-colors">
                  Co-ord Sets
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Tops" className="hover:text-[#F8F5F0] transition-colors">
                  Tops &amp; Blouses
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A477] font-medium mb-5">
              Client Concierge
            </h4>
            <ul className="space-y-2.5 text-sm font-light">
              <li>
                <Link to="/about" className="hover:text-[#F8F5F0] transition-colors">
                  Our Story &amp; Atelier
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F8F5F0] transition-colors">
                  Contact &amp; Styling Appointments
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#F8F5F0] transition-colors">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#F8F5F0] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/shop?sale=true" className="hover:text-[#F8F5F0] transition-colors">
                  Seasonal Offers
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#C5A477] transition-colors">
                  Atelier Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Flagship Atelier */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A477] font-medium mb-5">
              Flagship Atelier
            </h4>
            <ul className="space-y-3.5 text-sm font-light text-[#E8D5C4]/85">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-[#C5A477] shrink-0 mt-0.5" />
                <span>14 Kala Ghoda Art Precinct, Fort, Mumbai 400001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-[#C5A477] shrink-0" />
                <span>+91 22 4890 1120</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-[#C5A477] shrink-0" />
                <span>concierge@maaboutique.com</span>
              </li>
            </ul>
            <p className="text-xs text-[#D8BBA8]/75 mt-4">
              Mon – Sat: 10:30 AM – 8:00 PM
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D8BBA8]/75">
          <p>&copy; {new Date().getFullYear()} Maa Boutique. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Complimentary Express Shipping</span>
            <span>14-Day Atelier Returns</span>
            <span>Secure Checkout</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
