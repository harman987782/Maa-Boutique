import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star, Check, RefreshCw, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { apiRequest, formatPrice, resolveImageUrl } from '../utils/api';

const lookbookTiles = [
  { src: '/images/hero-mobile.jpg', label: 'Silk Evening', to: '/shop?category=Designer+Dresses' },
  { src: '/images/punjabi-suit.jpg', label: 'Punjabi Couture', to: '/shop?category=Punjabi+Suits' },
  { src: '/images/kurti-studio.jpg', label: 'Chanderi Kurtis', to: '/shop?category=Kurti+Sets' },
  { src: '/images/featured-editorial.jpg', label: 'Linen Co-ords', to: '/shop?category=Co-ord+Sets' },
  { src: '/images/handbag-studio.jpg', label: 'Leather Totes', to: '/shop?category=Handbags' },
  { src: '/images/jewellery-studio.jpg', label: 'Heirloom Jewels', to: '/shop?category=Jewellery' },
];

export default function HomePage() {
  const { products, categories, catalogLoading, catalogError, refreshCatalog, showToast } =
    useStore();

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMode, setNewsletterMode] = useState('subscribe');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState('');
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    apiRequest('/reviews')
      .then((data) => setReviews(data.reviews || []))
      .catch(() => setReviews([]));
  }, []);

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const shopTheLookItems = [
    products.find((p) => p.category === 'Designer Dresses') || products[0],
    products.find((p) => p.category === 'Handbags'),
    products.find((p) => p.category === 'Jewellery'),
    products.find((p) => p.category === 'Footwear'),
  ].filter(Boolean);

  async function handleNewsletterSubmit(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    setSubscribedMsg('');
    try {
      const endpoint =
        newsletterMode === 'subscribe' ? '/newsletter/subscribe' : '/newsletter/unsubscribe';
      const res = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
      });
      setSubscribedMsg(res.message);
      setNewsletterEmail('');
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubscribing(false);
    }
  }

  return (
    <div className="page-transition">
      {/* 1. Responsive Art-Directed Fashion Hero */}
      <section className="relative bg-[#EFE4D8] overflow-hidden md:min-h-[76vh] lg:min-h-[84vh] md:flex md:items-center">
        {/* Art-directed image: Portrait on mobile, Landscape on tablet/desktop */}
        <div className="relative w-full aspect-[3/4] max-h-[68vh] md:max-h-none md:aspect-auto md:absolute md:inset-0 md:h-full overflow-hidden bg-[#EFE4D8]">
          <picture className="block w-full h-full">
            <source media="(max-width: 767px)" srcSet="/images/hero-mobile.jpg" />
            <source media="(min-width: 768px)" srcSet="/images/hero-banner.jpg" />
            <img
              src="/images/hero-banner.jpg"
              alt="Maa Boutique luxury champagne silk maxi dress on model"
              fetchpriority="high"
              className="w-full h-full object-cover object-top md:object-[78%_20%]"
            />
          </picture>
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/95 via-[#FAF7F2]/75 to-transparent lg:from-[#FAF7F2]/90 lg:via-[#FAF7F2]/50 lg:to-transparent" />
        </div>

        {/* Single accessible H1 & CTA: below image on mobile, overlaid left on desktop */}
        <div className="relative bg-[#FAF7F2] md:bg-transparent px-4 py-8 md:py-20 md:px-6 lg:px-8 max-w-7xl mx-auto w-full border-b border-[#EFE4D8] md:border-b-0">
          <div className="max-w-xl mx-auto md:mx-0 text-center md:text-left space-y-4 md:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 md:px-3.5 md:py-1.5 bg-[#EFE4D8]/90 border border-[#D8BEA3] text-[10px] md:text-[11px] uppercase tracking-[0.22em] md:tracking-[0.25em] text-[#382923]">
              <Sparkles size={12} className="text-[#AF8B5C]" />
              <span>Atelier Collection</span>
            </div>

            <h1 className="font-serif text-[2rem] md:text-5xl lg:text-6xl font-medium text-[#382923] leading-[1.12] md:leading-[1.08] tracking-tight">
              Elegance in Every Thread.
            </h1>

            <p className="text-sm md:text-base lg:text-lg text-[#765548] font-normal leading-relaxed max-w-sm md:max-w-md mx-auto md:mx-0">
              Discover timeless styles designed to make every moment beautiful.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 md:gap-4 pt-1 md:pt-2">
              <Link
                to="/shop"
                className="px-6 md:px-8 py-3 md:py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.18em] md:tracking-[0.2em] font-medium hover:bg-[#AF8B5C] transition-colors inline-flex items-center gap-2"
              >
                <span>Shop Now</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/shop?category=New+Arrivals"
                className="px-6 md:px-8 py-3 md:py-3.5 bg-[#FAF7F2]/85 border border-[#382923] text-[#382923] text-xs uppercase tracking-[0.18em] md:tracking-[0.2em] font-medium hover:bg-[#EFE4D8] transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Error Banner if Backend Is Down */}
      {catalogError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="bg-white border border-red-300 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#382923]">Unable to load live boutique catalogue</p>
              <p className="text-xs text-[#765548] mt-0.5">{catalogError}</p>
            </div>
            <button
              type="button"
              onClick={refreshCatalog}
              className="px-5 py-2.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#AF8B5C]"
            >
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Circular Shop by Category Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] font-medium mb-1.5">
              Curated Wardrobe
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.18em] text-[#382923] hover:text-[#AF8B5C] inline-flex items-center gap-1.5 border-b border-[#382923] pb-1 w-fit"
          >
            <span>Explore All Categories</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="flex sm:grid sm:grid-cols-4 lg:grid-cols-7 gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-2">
          {categories.slice(0, 7).map((cat) => (
            <Link
              key={cat._id || cat.slug}
              to={
                cat.name === 'Sale Collection'
                  ? '/shop?sale=true'
                  : `/shop?category=${encodeURIComponent(cat.name)}`
              }
              className="group flex flex-col items-center text-center gap-2.5 shrink-0 w-24 sm:w-auto"
            >
              <div className="w-22 h-22 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full overflow-hidden border-2 border-[#D8BEA3] group-hover:border-[#AF8B5C] transition-colors bg-[#EFE4D8] p-1">
                <img
                  src={resolveImageUrl(cat.image)}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full rounded-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div>
                <h3 className="font-serif text-xs sm:text-sm text-[#382923] group-hover:text-[#AF8B5C] transition-colors leading-snug">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals */}
      <section className="bg-white border-y border-[#EFE4D8] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] font-medium mb-1.5">
                Just Landed
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">New Arrivals</h2>
            </div>
            <Link
              to="/shop?category=New+Arrivals"
              className="text-xs uppercase tracking-[0.18em] text-[#382923] hover:text-[#AF8B5C] inline-flex items-center gap-1.5 border-b border-[#382923] pb-1 w-fit"
            >
              <span>Shop New Arrivals</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {catalogLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-[4/5] bg-[#EFE4D8]/60 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Featured Editorial Collection */}
      <section className="bg-[#382923] text-[#FAF7F2] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#AF8B5C]/30">
              <img
                src="/images/featured-editorial.jpg"
                alt="Maa Boutique Featured Editorial Collection"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#AF8B5C]">
              Featured Collection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight">
              Quiet Luxury, Tailored for Modern Poise.
            </h2>
            <p className="text-sm sm:text-base text-[#EFE4D8]/85 leading-relaxed">
              Our signature atelier capsule celebrates luminous natural fibers — from hand-loomed
              Chanderi silk Punjabi suits and kurti sets to crisp Belgian linen co-ords.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/shop?category=Co-ord+Sets"
                className="px-7 py-3.5 bg-[#AF8B5C] text-[#382923] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#EFE4D8] transition-colors"
              >
                Shop Co-ord Sets
              </Link>
              <Link
                to="/shop?category=Punjabi+Suits"
                className="px-7 py-3.5 border border-[#AF8B5C]/60 text-[#FAF7F2] text-xs uppercase tracking-[0.18em] hover:bg-white/10 transition-colors"
              >
                Shop Punjabi Suits
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] font-medium mb-1.5">
              Client Favourites
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">Best Sellers</h2>
          </div>
          <Link
            to="/shop?sort=bestselling"
            className="text-xs uppercase tracking-[0.18em] text-[#382923] hover:text-[#AF8B5C] inline-flex items-center gap-1.5 border-b border-[#382923] pb-1 w-fit"
          >
            <span>View Best Sellers</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Seasonal Offers Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-[#EFE4D8] border border-[#D8BEA3] px-6 sm:px-12 py-10 sm:py-14 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#765548] font-medium">
              Seasonal Privilege
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">
              The Golden Hour Edit — Up to 30% Off
            </h2>
            <p className="text-sm sm:text-base text-[#765548]">
              Explore archival silk dresses, festive kurtis, and handcrafted accessories. Apply code{' '}
              <strong className="text-[#382923]">MAA10</strong> for an additional 10% off orders
              above ₹1,999.
            </p>
          </div>
          <Link
            to="/shop?sale=true"
            className="shrink-0 px-8 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#AF8B5C] transition-colors"
          >
            Shop Sale Collection
          </Link>
        </div>
      </section>

      {/* 7. Shop the Look */}
      {shopTheLookItems.length > 0 && (
        <section className="bg-white border-y border-[#EFE4D8] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8 sm:mb-10">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] font-medium mb-1.5">
                Complete Styling
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">Shop the Look</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 aspect-[4/5] overflow-hidden border border-[#EFE4D8]">
                <img
                  src="/images/hero-mobile.jpg"
                  alt="Shop the Look Champagne Silk Ensemble"
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="lg:col-span-7 divide-y divide-[#EFE4D8] border-y border-[#EFE4D8]">
                {shopTheLookItems.map((item) => {
                  const unitPrice = item.discountPrice ?? item.price;
                  return (
                    <Link
                      key={item._id}
                      to={`/product/${item.slug}`}
                      className="py-4 flex items-center gap-4 group hover:bg-[#FAF7F2] px-2 transition-colors"
                    >
                      <img
                        src={resolveImageUrl(item.images?.[0])}
                        alt={item.name}
                        loading="lazy"
                        className="w-16 h-20 object-cover object-top bg-[#EFE4D8] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#765548]">
                          {item.category}
                        </p>
                        <h3 className="font-serif text-base sm:text-lg text-[#382923] group-hover:text-[#AF8B5C] truncate">
                          {item.name}
                        </h3>
                        <p className="text-sm font-semibold text-[#382923] mt-0.5">
                          {formatPrice(unitPrice)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#382923] group-hover:text-[#AF8B5C] shrink-0">
                        <ShoppingBag size={14} />
                        <span className="hidden sm:inline">View Piece</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Brand Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] font-medium">
            Our Heritage
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#382923]">
            Crafted in Mumbai, Worn Everywhere
          </h2>
          <p className="text-sm sm:text-base text-[#765548] leading-relaxed">
            Every Maa Boutique garment begins with handloom Chanderi silks, breathable mulmul, and
            Belgian linen cut on the dress form for an effortless drape that transcends trends.
          </p>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#382923] border-b border-[#382923] pb-1 hover:text-[#AF8B5C] hover:border-[#AF8B5C]"
          >
            <span>Discover Our Story</span>
            <ArrowRight size={13} />
          </Link>
        </div>
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <div className="aspect-[4/5] overflow-hidden border border-[#EFE4D8]">
            <img
              src="/images/punjabi-suit.jpg"
              alt="Artisanal Silk Punjabi Suit"
              loading="lazy"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="aspect-[4/5] overflow-hidden border border-[#EFE4D8] mt-6">
            <img
              src="/images/kurti-studio.jpg"
              alt="Hand-embroidered Chanderi Kurti Set"
              loading="lazy"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* 9. Genuine Customer Reviews (Only when real DB reviews exist) */}
      {reviews.length > 0 && (
        <section className="bg-white border-y border-[#EFE4D8] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-10">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] font-medium mb-1.5">
                Verified Client Reviews
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">
                Shared by Our Community
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((r) => (
                <div
                  key={r._id}
                  className="bg-[#FAF7F2] border border-[#EFE4D8] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={
                            i < r.rating ? 'text-[#AF8B5C] fill-[#AF8B5C]' : 'text-[#D8BEA3]'
                          }
                        />
                      ))}
                    </div>
                    {r.title && <h3 className="font-serif text-lg text-[#382923]">{r.title}</h3>}
                    <p className="text-sm text-[#765548] leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
                  </div>
                  <div className="pt-3 border-t border-[#EFE4D8] flex items-center justify-between text-xs">
                    <span className="font-medium text-[#382923]">{r.userName}</span>
                    {r.productSlug && (
                      <Link
                        to={`/product/${r.productSlug}`}
                        className="text-[#AF8B5C] hover:underline truncate max-w-[140px]"
                      >
                        {r.productName || 'View Piece'}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. Fashion Lookbook */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] font-medium mb-1.5">
              Atelier Lookbook
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">
              Seasonal Silhouettes
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.18em] text-[#382923] hover:text-[#AF8B5C] inline-flex items-center gap-1.5"
          >
            <span>Browse Full Collection</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {lookbookTiles.map((tile) => (
            <Link
              key={tile.label}
              to={tile.to}
              className="group relative aspect-[3/4] overflow-hidden bg-[#EFE4D8]"
            >
              <img
                src={tile.src}
                alt={tile.label}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#382923]/75 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-[11px] uppercase tracking-[0.16em] text-[#FAF7F2]">
                {tile.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 11. Newsletter Subscription */}
      <section className="bg-[#EFE4D8] border-t border-[#D8BEA3] py-16 sm:py-20">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#765548]">
            The Atelier Dispatch
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#382923]">
            Join Our Private Inner Circle
          </h2>
          <p className="text-sm text-[#765548]">
            Receive early access to seasonal drops and use code <strong>MAA10</strong> for 10% off
            orders above ₹1,999.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-3 pt-2 max-w-lg mx-auto"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 bg-white border border-[#D8BEA3] text-sm text-[#382923] placeholder:text-[#765548]/70 focus:outline-none focus:border-[#382923]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-7 py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#AF8B5C] transition-colors disabled:opacity-60"
            >
              {subscribing
                ? 'Please wait...'
                : newsletterMode === 'subscribe'
                  ? 'Subscribe'
                  : 'Unsubscribe'}
            </button>
          </form>

          <button
            type="button"
            onClick={() =>
              setNewsletterMode((m) => (m === 'subscribe' ? 'unsubscribe' : 'subscribe'))
            }
            className="text-[11px] text-[#765548] underline hover:text-[#382923]"
          >
            {newsletterMode === 'subscribe'
              ? 'Want to unsubscribe from our mailing list?'
              : 'Back to Subscribe'}
          </button>

          {subscribedMsg && (
            <div className="pt-1">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#382923] bg-white px-4 py-2 border border-[#D8BEA3]">
                <Check size={14} className="text-[#AF8B5C] shrink-0" />
                <span>{subscribedMsg}</span>
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
