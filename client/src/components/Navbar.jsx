import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'New Arrivals', to: '/shop?category=New+Arrivals' },
  { label: 'Western Wear', to: '/shop?category=Western+Wear' },
  { label: 'Ethnic Wear', to: '/shop?category=Ethnic+Wear' },
  { label: 'Dresses', to: '/shop?category=Dresses' },
  { label: 'Co-ord Sets', to: '/shop?category=Co-ord+Sets' },
  { label: 'Tops', to: '/shop?category=Tops' },
  { label: 'Sale', to: '/shop?sale=true', highlight: true },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const { cartStats, wishlist } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  }

  return (
    <header className="sticky top-0 z-40">
      {/* Premium Announcement Bar */}
      <div className="bg-[#3D302B] text-[#F8F5F0] text-[11px] sm:text-xs tracking-[0.16em] uppercase py-2 px-4 text-center">
        <span>Complimentary Express Shipping on Orders Above $200</span>
        <span className="hidden sm:inline mx-3 text-[#C5A477]">•</span>
        <span className="hidden sm:inline text-[#E8D5C4]">
          Seasonal Atelier Edit — Up to 20% Off Selected Pieces
        </span>
      </div>

      {/* Main Sticky Navigation */}
      <div className="bg-[#F8F5F0]/95 backdrop-blur-md border-b border-[#E6DDD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 sm:h-20 gap-4">
            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 -ml-2 text-[#3D302B] hover:text-[#C5A477] transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Boutique Logo */}
            <Link to="/" className="flex flex-col items-start sm:items-center lg:items-start shrink-0 group">
              <span className="font-serif text-xl sm:text-2xl tracking-[0.22em] font-semibold text-[#3D302B] group-hover:text-[#C5A477] transition-colors">
                MAA BOUTIQUE
              </span>
              <span className="text-[9px] tracking-[0.35em] uppercase text-[#6E5D55] -mt-0.5">
                Women&apos;s Luxury Atelier
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-5 text-[12px] tracking-[0.08em] uppercase font-medium">
              {navLinks.map((item) => (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `whitespace-nowrap transition-colors duration-200 py-1 border-b border-transparent hover:text-[#C5A477] ${
                      item.highlight
                        ? 'text-[#B08E60] font-semibold'
                        : isActive && item.to === '/'
                          ? 'text-[#3D302B]'
                          : 'text-[#3D302B]/85'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Compact Desktop Nav for lg screens (1024-1279px) */}
            <nav className="hidden lg:flex xl:hidden items-center gap-4 text-[11px] tracking-[0.08em] uppercase font-medium">
              {navLinks.slice(0, 7).map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="whitespace-nowrap text-[#3D302B]/85 hover:text-[#C5A477] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link to="/shop?sale=true" className="text-[#B08E60] font-semibold">
                Sale
              </Link>
            </nav>

            {/* Right Action Icons */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="p-2 text-[#3D302B] hover:text-[#C5A477] transition-colors"
                aria-label="Search"
              >
                <Search size={19} strokeWidth={1.6} />
              </button>

              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider bg-[#E8D5C4] text-[#3D302B] rounded-full hover:bg-[#D8BBA8] transition-colors"
                >
                  <ShieldCheck size={14} />
                  <span>Admin</span>
                </Link>
              )}

              <Link
                to="/account"
                className="p-2 text-[#3D302B] hover:text-[#C5A477] transition-colors relative"
                aria-label="My Account"
                title={user ? `Signed in as ${user.name}` : 'Sign In / My Account'}
              >
                <User size={19} strokeWidth={1.6} />
                {user && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C5A477]" />
                )}
              </Link>

              <Link
                to="/wishlist"
                className="p-2 text-[#3D302B] hover:text-[#C5A477] transition-colors relative"
                aria-label="Wishlist"
              >
                <Heart size={19} strokeWidth={1.6} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C5A477] text-[#F8F5F0] text-[10px] font-medium flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="p-2 text-[#3D302B] hover:text-[#C5A477] transition-colors relative"
                aria-label="Shopping Cart"
              >
                <ShoppingBag size={19} strokeWidth={1.6} />
                {cartStats.itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#3D302B] text-[#F8F5F0] text-[10px] font-medium flex items-center justify-center">
                    {cartStats.itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Expandable Search Bar */}
          {searchOpen && (
            <form
              onSubmit={handleSearchSubmit}
              className="pb-4 pt-1 border-t border-[#E6DDD3] flex items-center gap-3"
            >
              <Search size={17} className="text-[#6E5D55]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search silk dresses, co-ord sets, chanderi sarees, blazers..."
                className="w-full bg-transparent text-sm text-[#3D302B] placeholder:text-[#6E5D55]/70 focus:outline-none py-1.5"
                autoFocus
              />
              <button
                type="submit"
                className="px-5 py-2 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-widest hover:bg-[#C5A477] transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#6E5D55] hover:text-[#3D302B]"
              >
                <X size={18} />
              </button>
            </form>
          )}
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#F8F5F0] border-t border-[#E6DDD3] px-6 py-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <form onSubmit={handleSearchSubmit} className="flex items-center border border-[#D8BBA8] bg-[#FBF9F6] px-3 py-2">
              <Search size={16} className="text-[#6E5D55] mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pieces..."
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </form>
            <div className="grid grid-cols-1 divide-y divide-[#E6DDD3]">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3 text-sm tracking-[0.12em] uppercase ${
                    item.highlight ? 'text-[#B08E60] font-semibold' : 'text-[#3D302B]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-sm tracking-[0.12em] uppercase text-[#C5A477] font-semibold"
                >
                  Admin Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
