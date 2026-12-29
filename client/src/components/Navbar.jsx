import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, formatPrice, resolveImageUrl } from '../utils/api';

const primaryNavLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'New Arrivals', to: '/shop?category=New+Arrivals' },
  { label: 'Western Wear', to: '/shop?category=Western+Wear' },
  { label: 'Ethnic Wear', to: '/shop?category=Ethnic+Wear' },
  { label: 'Dresses', to: '/shop?category=Designer+Dresses' },
];

const secondaryNavLinks = [
  { label: 'Sale', to: '/shop?sale=true', highlight: true },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const { cartStats, wishlist, categories } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const catRef = useRef(null);

  // Close menus when route changes
  useEffect(() => {
    setMobileOpen(false);
    setCatMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Keyboard Escape handler and outside-click close for category dropdown
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setCatMenuOpen(false);
        setSearchOpen(false);
      }
    }
    function onClickOutside(e) {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatMenuOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  // Debounced live search suggestions
  useEffect(() => {
    const q = searchQuery.trim();
    if (!searchOpen || q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(`/products/suggestions?q=${encodeURIComponent(q)}`)
        .then((res) => setSuggestions(res.suggestions || []))
        .catch(() => setSuggestions([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  function isLinkActive(to) {
    const current = `${location.pathname}${location.search}`;
    if (to === '/') return location.pathname === '/';
    if (to === '/shop') return location.pathname === '/shop' && !location.search;
    return current === to;
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-[#382923] text-[#FAF7F2] text-[10px] sm:text-xs tracking-[0.12em] sm:tracking-[0.16em] uppercase py-2 px-3 text-center">
        <span className="inline-block truncate max-w-full">
          Complimentary Express Shipping Above ₹2,999
        </span>
        <span className="hidden md:inline mx-3 text-[#AF8B5C]">•</span>
        <span className="hidden md:inline text-[#EFE4D8]">
          Use Code MAA10 for 10% Off Your Atelier Order
        </span>
      </div>

      {/* Main Sticky Bar */}
      <div className="bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EFE4D8]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-5 xl:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 lg:gap-3">
            {/* Left: Hamburger (mobile/tablet) */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 -ml-1 text-[#382923] hover:text-[#AF8B5C] transition-colors shrink-0"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            {/* Boutique Logo */}
            <Link
              to="/"
              className="flex flex-col items-center lg:items-start shrink-0 group"
            >
              <span className="font-serif text-[16px] sm:text-xl lg:text-[16px] xl:text-[21px] tracking-[0.1em] xl:tracking-[0.18em] font-semibold text-[#382923] group-hover:text-[#AF8B5C] transition-colors whitespace-nowrap">
                MAA BOUTIQUE
              </span>
              <span className="hidden sm:block text-[8.5px] xl:text-[9px] tracking-[0.18em] xl:tracking-[0.26em] uppercase text-[#765548] -mt-0.5 whitespace-nowrap">
                Elegance in Every Thread
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-2 xl:gap-4 text-[10px] xl:text-[11.5px] tracking-[0.03em] xl:tracking-[0.07em] uppercase font-medium"
            >
              {primaryNavLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`whitespace-nowrap transition-colors py-1 border-b-2 ${
                    isLinkActive(item.to)
                      ? 'text-[#382923] border-[#AF8B5C]'
                      : 'text-[#382923]/80 border-transparent hover:text-[#AF8B5C]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              {/* Categories Dropdown */}
              <div className="relative" ref={catRef}>
                <button
                  type="button"
                  onClick={() => setCatMenuOpen((prev) => !prev)}
                  aria-expanded={catMenuOpen}
                  className="inline-flex items-center gap-1 whitespace-nowrap py-1 text-[#382923]/80 hover:text-[#AF8B5C] transition-colors uppercase"
                >
                  <span>Categories</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform ${catMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {catMenuOpen && (
                  <div className="absolute left-0 top-full mt-3 w-64 bg-white border border-[#D8BEA3] shadow-xl py-2 z-50">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id || cat.slug}
                        to={
                          cat.name === 'Sale Collection'
                            ? '/shop?sale=true'
                            : `/shop?category=${encodeURIComponent(cat.name)}`
                        }
                        onClick={() => setCatMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-2 text-[11px] tracking-[0.1em] uppercase text-[#382923] hover:bg-[#FAF7F2] hover:text-[#AF8B5C]"
                      >
                        <span>{cat.name}</span>
                        {typeof cat.productCount === 'number' && (
                          <span className="text-[10px] text-[#765548]">{cat.productCount}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {secondaryNavLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`whitespace-nowrap transition-colors py-1 border-b-2 ${
                    item.highlight
                      ? 'text-[#AF8B5C] font-semibold'
                      : 'text-[#382923]/80 hover:text-[#AF8B5C]'
                  } ${
                    isLinkActive(item.to) ? 'border-[#AF8B5C]' : 'border-transparent'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right Action Icons (compact on mobile so 320px-430px never overflows) */}
            <div className="flex items-center gap-1 lg:gap-1 xl:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="p-2 text-[#382923] hover:text-[#AF8B5C] transition-colors"
                aria-label="Search Products"
              >
                <Search size={19} strokeWidth={1.6} />
              </button>

              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 text-[11px] uppercase tracking-wider bg-[#EFE4D8] text-[#382923] rounded-full hover:bg-[#D8BEA3] transition-colors"
                >
                  <ShieldCheck size={14} />
                  <span>Admin</span>
                </Link>
              )}

              <Link
                to="/account"
                className="hidden sm:inline-flex p-2 text-[#382923] hover:text-[#AF8B5C] transition-colors relative"
                aria-label="My Account"
                title={user ? `Signed in as ${user.name}` : 'Sign In / My Account'}
              >
                <User size={19} strokeWidth={1.6} />
                {user && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#AF8B5C]" />
                )}
              </Link>

              <Link
                to="/wishlist"
                className="hidden sm:inline-flex p-2 text-[#382923] hover:text-[#AF8B5C] transition-colors relative"
                aria-label="Wishlist"
              >
                <Heart size={19} strokeWidth={1.6} />
                {wishlist.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#AF8B5C] text-white text-[10px] font-medium flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="p-2 text-[#382923] hover:text-[#AF8B5C] transition-colors relative"
                aria-label="Shopping Bag"
              >
                <ShoppingBag size={19} strokeWidth={1.6} />
                {cartStats.itemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#382923] text-[#FAF7F2] text-[10px] font-medium flex items-center justify-center">
                    {cartStats.itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Expandable Search Bar with Live Suggestions */}
          {searchOpen && (
            <div className="pb-4 pt-2 border-t border-[#EFE4D8] relative">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 sm:gap-3">
                <Search size={17} className="text-[#765548] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Punjabi suits, kurti sets, silk dresses, handbags..."
                  className="w-full min-w-0 bg-transparent text-sm text-[#382923] placeholder:text-[#765548]/70 focus:outline-none py-1.5"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 sm:px-5 py-2 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-widest hover:bg-[#AF8B5C] transition-colors shrink-0"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 text-[#765548] hover:text-[#382923] shrink-0"
                  aria-label="Close search"
                >
                  <X size={18} />
                </button>
              </form>

              {suggestions.length > 0 && (
                <div className="mt-2 bg-white border border-[#D8BEA3] shadow-lg divide-y divide-[#EFE4D8] max-h-80 overflow-y-auto">
                  {suggestions.map((s) => (
                    <Link
                      key={s._id}
                      to={`/product/${s.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 p-3 hover:bg-[#FAF7F2] transition-colors"
                    >
                      <img
                        src={resolveImageUrl(s.image)}
                        alt={s.name}
                        className="w-10 h-12 object-cover bg-[#EFE4D8] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-sm text-[#382923] truncate">{s.name}</p>
                        <p className="text-[11px] text-[#765548]">{s.category}</p>
                      </div>
                      <span className="text-xs font-medium text-[#382923] shrink-0">
                        {formatPrice(s.price)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#FAF7F2] border-t border-[#EFE4D8] px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center border border-[#D8BEA3] bg-white px-3 py-2"
            >
              <Search size={16} className="text-[#765548] mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pieces..."
                className="w-full min-w-0 bg-transparent text-sm focus:outline-none"
              />
            </form>

            {/* Quick Account & Wishlist Pills inside Mobile Drawer */}
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-white border border-[#D8BEA3] text-xs uppercase tracking-wider text-[#382923]"
              >
                <User size={15} />
                <span>{user ? 'My Account' : 'Sign In'}</span>
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-white border border-[#D8BEA3] text-xs uppercase tracking-wider text-[#382923]"
              >
                <Heart size={15} />
                <span>Wishlist ({wishlist.length})</span>
              </Link>
            </div>

            <div className="divide-y divide-[#EFE4D8]">
              {[...primaryNavLinks, ...secondaryNavLinks].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`block py-3 text-xs tracking-[0.14em] uppercase ${
                    item.highlight ? 'text-[#AF8B5C] font-semibold' : 'text-[#382923]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <div className="py-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#765548] mb-2">
                  All Categories
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id || cat.slug}
                      to={
                        cat.name === 'Sale Collection'
                          ? '/shop?sale=true'
                          : `/shop?category=${encodeURIComponent(cat.name)}`
                      }
                      onClick={() => setMobileOpen(false)}
                      className="text-xs text-[#382923] py-1.5 hover:text-[#AF8B5C] truncate"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-xs tracking-[0.14em] uppercase text-[#AF8B5C] font-semibold"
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
