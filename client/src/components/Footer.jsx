import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#382923] text-[#EFE4D8] pt-14 pb-10 border-t border-[#AF8B5C]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#EFE4D8]/15">
          {/* Brand Column */}
          <div className="space-y-4">
            <div>
              <h3 className="font-serif text-2xl tracking-[0.2em] text-[#FAF7F2]">
                MAA BOUTIQUE
              </h3>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#AF8B5C] mt-1">
                Elegance in Every Thread
              </p>
            </div>
            <p className="text-sm text-[#EFE4D8]/80 leading-relaxed font-light">
              A contemporary Indian women&apos;s fashion atelier pairing heritage craftsmanship with
              architectural silhouettes for timeless grace.
            </p>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#AF8B5C] font-medium mb-4">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm font-light">
              <li>
                <Link to="/shop?category=New+Arrivals" className="hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Punjabi+Suits" className="hover:text-white transition-colors">
                  Punjabi Suits
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Kurti+Sets" className="hover:text-white transition-colors">
                  Kurti Sets
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Designer+Dresses" className="hover:text-white transition-colors">
                  Designer Dresses
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Western+Wear" className="hover:text-white transition-colors">
                  Western Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Handbags" className="hover:text-white transition-colors">
                  Handbags &amp; Jewellery
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#AF8B5C] font-medium mb-4">
              Client Concierge
            </h4>
            <ul className="space-y-2.5 text-sm font-light">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Our Story &amp; Atelier
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Styling Appointments
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-white transition-colors">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-white transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/shop?sale=true" className="hover:text-white transition-colors">
                  Sale Collection
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#AF8B5C] transition-colors">
                  Atelier Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Flagship Atelier */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#AF8B5C] font-medium mb-4">
              Flagship Atelier
            </h4>
            <ul className="space-y-3 text-sm font-light text-[#EFE4D8]/85">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-[#AF8B5C] shrink-0 mt-0.5" />
                <span>14 Kala Ghoda Art Precinct, Fort, Mumbai 400001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-[#AF8B5C] shrink-0" />
                <a href="tel:+912248901120" className="hover:text-white transition-colors">
                  +91 22 4890 1120
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-[#AF8B5C] shrink-0" />
                <a href="mailto:concierge@maaboutique.com" className="hover:text-white transition-colors">
                  concierge@maaboutique.com
                </a>
              </li>
            </ul>
            <p className="text-xs text-[#D8BEA3]/80 mt-4">
              Mon – Sat: 10:30 AM – 8:00 PM IST
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D8BEA3]/80 text-center sm:text-left">
          <p>&copy; {new Date().getFullYear()} Maa Boutique. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <span>Free Express Shipping Above ₹2,999</span>
            <span>14-Day Returns</span>
            <span>Secure Checkout</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
