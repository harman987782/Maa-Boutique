import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star, Instagram, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { apiRequest } from '../utils/api';

const testimonials = [
  {
    name: 'Meera Deshmukh',
    city: 'Mumbai',
    quote:
      'The Aurelia silk maxi drapes like liquid champagne. Every seam feels couture-finished and effortless from morning gallery visits to evening dinners.',
  },
  {
    name: 'Sophia Laurent',
    city: 'Paris',
    quote:
      'Maa Boutique has become my first stop for understated luxury. The Belgian linen co-ord set travelled across Europe without losing its crisp silhouette.',
  },
  {
    name: 'Aarohi Malhotra',
    city: 'New Delhi',
    quote:
      'Their Chanderi and Organza pieces honor Indian craftsmanship with a remarkably modern, minimalist restraint. Truly timeless.',
  },
];

const galleryImages = [
  '/images/hero-banner.jpg',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
  '/images/featured-editorial.jpg',
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
];

export default function HomePage() {
  const { products, categories, showToast } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState('');

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const trending = products.filter((p) => p.isTrending).slice(0, 4);

  async function handleNewsletterSubmit(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await apiRequest('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
      });
      setSubscribedMsg(res.message);
      setNewsletterEmail('');
      showToast('Subscribed to Maa Boutique Atelier Letters');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubscribing(false);
    }
  }

  return (
    <div className="page-transition">
      {/* 1. Hero Banner */}
      <section className="relative min-h-[78vh] lg:min-h-[86vh] flex items-center overflow-hidden bg-[#E8D5C4]">
        <img
          src="/images/hero-banner.jpg"
          alt="Maa Boutique Luxury Women's Fashion"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F8F5F0]/95 via-[#F8F5F0]/75 to-transparent lg:from-[#F8F5F0]/92 lg:via-[#F8F5F0]/55 lg:to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="max-w-xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#E8D5C4]/80 border border-[#C5A477]/40 text-[11px] uppercase tracking-[0.25em] text-[#3D302B]">
              <Sparkles size={13} className="text-[#C5A477]" />
              <span>Atelier Collection 2026</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#3D302B] leading-[1.1] tracking-tight">
              Elegance in Every Thread.
            </h1>

            <p className="text-base sm:text-lg text-[#6E5D55] font-light leading-relaxed max-w-md">
              Discover timeless styles designed to make every moment beautiful.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="px-8 py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#C5A477] transition-colors duration-300 inline-flex items-center gap-2"
              >
                <span>Shop Now</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/shop?category=New+Arrivals"
                className="px-8 py-3.5 bg-[#F8F5F0]/80 border border-[#3D302B] text-[#3D302B] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#E8D5C4] transition-colors duration-300"
              >
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] font-medium mb-2">
              Curated Wardrobe
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.18em] text-[#3D302B] hover:text-[#C5A477] inline-flex items-center gap-1.5 border-b border-[#3D302B] pb-1 w-fit"
          >
            <span>View All Categories</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat._id || cat.slug}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group relative aspect-[3/4] overflow-hidden bg-[#E8D5C4]"
            >
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3D302B]/80 via-[#3D302B]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-[#F8F5F0]">
                <h3 className="font-serif text-base sm:text-lg leading-tight">{cat.name}</h3>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#E8D5C4] inline-flex items-center gap-1 mt-1 opacity-85 group-hover:opacity-100">
                  Explore <ArrowRight size={11} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals */}
      <section className="bg-[#FBF9F6] border-y border-[#E6DDD3] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] font-medium mb-2">
                Just Landed
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">New Arrivals</h2>
            </div>
            <Link
              to="/shop?category=New+Arrivals"
              className="text-xs uppercase tracking-[0.18em] text-[#3D302B] hover:text-[#C5A477] inline-flex items-center gap-1.5 border-b border-[#3D302B] pb-1 w-fit"
            >
              <span>Shop New Arrivals</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#E8D5C4] border border-[#D8BBA8] px-6 sm:px-12 py-12 sm:py-16 flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#3D302B]/80 font-medium">
              Limited-Time Atelier Privilege
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">
              The Golden Hour Edit — Up to 20% Off
            </h2>
            <p className="text-sm sm:text-base text-[#6E5D55] font-light">
              Indulge in hand-loomed Chanderi silks, Belgian linen co-ords, and bias-cut evening
              gowns with complimentary express delivery above $200.
            </p>
          </div>
          <Link
            to="/shop?sale=true"
            className="shrink-0 px-9 py-4 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.22em] font-medium hover:bg-[#C5A477] transition-colors"
          >
            Shop Seasonal Offers
          </Link>
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] font-medium mb-2">
              Most Coveted
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">Best Sellers</h2>
          </div>
          <Link
            to="/shop?sort=rating"
            className="text-xs uppercase tracking-[0.18em] text-[#3D302B] hover:text-[#C5A477] inline-flex items-center gap-1.5 border-b border-[#3D302B] pb-1 w-fit"
          >
            <span>Explore Top Rated</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Featured Editorial Collection */}
      <section className="bg-[#3D302B] text-[#F8F5F0] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 relative">
            <div className="aspect-[4/3] overflow-hidden border border-[#C5A477]/30">
              <img
                src="/images/featured-editorial.jpg"
                alt="Maison Maa Featured Editorial Collection"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477]">
              Featured Editorial
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight">
              Quiet Luxury, Tailored for Modern Poise.
            </h2>
            <p className="text-sm sm:text-base text-[#E8D5C4]/85 font-light leading-relaxed">
              Our signature capsule celebrates sculptural tailoring and luminous natural fibers.
              From sunlit linen co-ord sets to fluid draped ethnic-modern silhouettes, each piece
              is produced in small runs to ensure impeccable finish.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/shop?category=Co-ord+Sets"
                className="px-7 py-3.5 bg-[#C5A477] text-[#3D302B] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#E8D5C4] transition-colors"
              >
                Shop Co-ord Sets
              </Link>
              <Link
                to="/about"
                className="px-7 py-3.5 border border-[#C5A477]/60 text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#F8F5F0]/10 transition-colors"
              >
                Read Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Trending Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] font-medium mb-2">
              Season&apos;s Spotlight
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">
              Trending Collections
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.18em] text-[#3D302B] hover:text-[#C5A477] inline-flex items-center gap-1.5 border-b border-[#3D302B] pb-1 w-fit"
          >
            <span>Discover More</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* 8. Customer Testimonials */}
      <section className="bg-[#FBF9F6] border-y border-[#E6DDD3] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] font-medium mb-2">
              Client Voices
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">
              Worn &amp; Loved Worldwide
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-[#F8F5F0] border border-[#E6DDD3] p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className="text-[#C5A477] fill-[#C5A477]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#3D302B]/90 leading-relaxed font-light italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E6DDD3]">
                  <p className="font-serif text-base text-[#3D302B]">{t.name}</p>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E5D55]">{t.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Instagram-Inspired Gallery */}
      <section id="instagram" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] font-medium mb-2">
              @maaboutique.atelier
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">
              Styled by Our Muse Community
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#6E5D55]">
            <Instagram size={15} className="text-[#C5A477]" />
            <span>Share your look with #MaaElegance</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {galleryImages.map((src, idx) => (
            <Link
              key={idx}
              to="/shop"
              className="group relative aspect-square overflow-hidden bg-[#E8D5C4]"
            >
              <img
                src={src}
                alt={`Maa Boutique lookbook ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-[#3D302B]/0 group-hover:bg-[#3D302B]/25 transition-colors flex items-center justify-center">
                <Instagram
                  size={22}
                  className="text-[#F8F5F0] opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. Newsletter Subscription */}
      <section className="bg-[#E8D5C4]/60 border-t border-[#D8BBA8] py-20">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-5">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#6E5D55]">
            The Atelier Dispatch
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">
            Join Our Private Inner Circle
          </h2>
          <p className="text-sm text-[#6E5D55] font-light">
            Receive early access to seasonal capsule drops, private trunk shows, and 10% off your
            first online order.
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
              className="flex-1 px-4 py-3.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm text-[#3D302B] placeholder:text-[#6E5D55]/70 focus:outline-none focus:border-[#3D302B]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-8 py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#C5A477] transition-colors disabled:opacity-60"
            >
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>

          {subscribedMsg && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#3D302B] bg-[#F8F5F0] px-4 py-2 border border-[#C5A477]/50">
              <Check size={14} className="text-[#C5A477]" />
              <span>{subscribedMsg}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
