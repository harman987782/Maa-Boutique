import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  Minus,
  Plus,
  ChevronRight,
  Ruler,
  X,
  ZoomIn,
  Zap,
} from 'lucide-react';
import { apiRequest, formatPrice, resolveImageUrl } from '../utils/api';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    addToCart,
    setBuyNowItem,
    toggleWishlist,
    isInWishlist,
    recentlyViewed,
    trackRecentlyViewed,
    showToast,
  } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Review form state
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  // Touch swipe tracking
  const touchStartX = useRef(0);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/products/${slug}`)
      .then((data) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setReviews(data.reviews || []);
        setActiveImage(0);
        setSelectedSize(data.product.sizes?.[0] || '');
        setSelectedColor(data.product.colors?.[0]?.name || 'Champagne');
        setQuantity(1);
        trackRecentlyViewed(data.product);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-[4/5] bg-[#EFE4D8]/60 animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-[#EFE4D8]/60 w-3/4 animate-pulse" />
            <div className="h-6 bg-[#EFE4D8]/60 w-1/3 animate-pulse" />
            <div className="h-32 bg-[#EFE4D8]/60 w-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#382923] mb-3">Piece Not Found</h1>
        <p className="text-sm text-[#765548] mb-6">
          This garment may have sold out or moved to our seasonal archive.
        </p>
        <Link
          to="/shop"
          className="px-7 py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em]"
        >
          Return to Boutique
        </Link>
      </div>
    );
  }

  const baseImages = product.images?.length ? product.images : ['/images/hero-mobile.jpg'];
  const variantImages = (product.colors || []).map((c) => c.image).filter(Boolean);
  const allImages = Array.from(new Set([...baseImages, ...variantImages])).map(resolveImageUrl);

  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const wishlisted = isInWishlist(product._id);
  const outOfStock = Number(product.stock) <= 0;
  const requiresSize = (product.sizes || []).length > 0;

  function handleColorSelect(colorObj) {
    setSelectedColor(colorObj.name);
    if (colorObj.image) {
      const resolved = resolveImageUrl(colorObj.image);
      const idx = allImages.indexOf(resolved);
      if (idx > -1) setActiveImage(idx);
    }
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e) {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45 && allImages.length > 1) {
      if (diff > 0) setActiveImage((prev) => (prev + 1) % allImages.length);
      else setActiveImage((prev) => (prev - 1 + allImages.length) % allImages.length);
    }
  }

  function handleAddToBag() {
    if (requiresSize && !selectedSize) {
      showToast('Please select a size first.', 'error');
      return;
    }
    addToCart(product, { size: selectedSize || 'One Size', color: selectedColor, quantity });
  }

  function handleBuyNow() {
    if (outOfStock) return;
    if (requiresSize && !selectedSize) {
      showToast('Please select a size first.', 'error');
      return;
    }
    const matchedColor = (product.colors || []).find((c) => c.name === selectedColor);
    setBuyNowItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: resolveImageUrl(matchedColor?.image || product.images?.[0]),
      price: currentPrice,
      originalPrice: product.price,
      stock: product.stock,
      size: selectedSize || 'One Size',
      color: selectedColor,
      quantity,
    });
    navigate('/checkout?mode=buy-now');
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to submit a review.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await apiRequest(`/reviews/${product._id}`, {
        method: 'POST',
        body: JSON.stringify(reviewForm),
      });
      setReviews((prev) => {
        const filtered = prev.filter((r) => r._id !== res.review._id);
        return [res.review, ...filtered];
      });
      setReviewForm({ rating: 5, title: '', comment: '' });
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  }

  const otherRecentlyViewed = recentlyViewed.filter((p) => p._id !== product._id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14 page-transition">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#765548] uppercase tracking-wider mb-6 overflow-x-auto whitespace-nowrap">
        <Link to="/" className="hover:text-[#382923]">
          Home
        </Link>
        <ChevronRight size={13} className="shrink-0" />
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#382923]"
        >
          {product.category}
        </Link>
        <ChevronRight size={13} className="shrink-0" />
        <span className="text-[#382923] truncate">{product.name}</span>
      </nav>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Image Gallery with Swipe & Zoom */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
          {allImages.length > 1 && (
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0 no-scrollbar">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-[4/5] w-16 sm:w-full overflow-hidden border transition-all shrink-0 ${
                    activeImage === idx
                      ? 'border-[#382923] ring-1 ring-[#382923]'
                      : 'border-[#EFE4D8] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}

          <div
            className="flex-1 relative aspect-[4/5] bg-[#EFE4D8]/30 overflow-hidden border border-[#EFE4D8] group cursor-zoom-in"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => setZoomOpen(true)}
          >
            <img
              src={allImages[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 text-[#382923] text-[10px] uppercase tracking-wider inline-flex items-center gap-1.5 border border-[#D8BEA3]">
              <ZoomIn size={13} />
              <span>Zoom</span>
            </span>
          </div>
        </div>

        {/* Right Purchase Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2.5 border-b border-[#EFE4D8] pb-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.2em] text-[#AF8B5C] font-medium">
                {product.category}
              </span>
              {product.sku && (
                <span className="text-[11px] text-[#765548]">SKU: {product.sku}</span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl text-[#382923] leading-tight">
              {product.name}
            </h1>

            {reviews.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <Star size={14} className="text-[#AF8B5C] fill-[#AF8B5C]" />
                <span className="font-medium">{product.rating}</span>
                <span className="text-[#765548]">({reviews.length} verified reviews)</span>
              </div>
            )}

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-semibold text-[#382923]">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#765548] line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="px-2.5 py-0.5 bg-[#EFE4D8] text-[#382923] text-[11px] uppercase tracking-wider font-medium">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-[#765548]">Inclusive of atelier craftsmanship</p>
          </div>

          <p className="text-sm text-[#765548] leading-relaxed">{product.description}</p>

          {/* Colour Selector */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#382923] mb-2">
                Colour: <span className="text-[#765548]">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColorSelect(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      selectedColor === c.name
                        ? 'border-[#382923] scale-110'
                        : 'border-[#D8BEA3]'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                    aria-label={`Select colour ${c.name}`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selector + Size Guide */}
          {requiresSize && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs uppercase tracking-[0.16em] text-[#382923]">
                  Select Size: <span className="text-[#765548]">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-[11px] text-[#AF8B5C] hover:underline inline-flex items-center gap-1"
                >
                  <Ruler size={13} />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[46px] px-3.5 py-2 text-xs uppercase tracking-wider border transition-colors ${
                      selectedSize === size
                        ? 'bg-[#382923] text-[#FAF7F2] border-[#382923]'
                        : 'bg-white text-[#382923] border-[#D8BEA3] hover:border-[#382923]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag + Wishlist */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#D8BEA3] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-3 text-[#382923] hover:bg-[#EFE4D8]"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  disabled={outOfStock}
                  className="px-3 py-3 text-[#382923] hover:bg-[#EFE4D8] disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToBag}
                className="flex-1 py-3.5 px-5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.18em] font-medium flex items-center justify-center gap-2 hover:bg-[#AF8B5C] transition-colors disabled:opacity-50"
              >
                <ShoppingBag size={15} />
                <span>{outOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`p-3.5 border transition-colors ${
                  wishlisted
                    ? 'border-[#382923] bg-[#382923] text-[#AF8B5C]'
                    : 'border-[#D8BEA3] bg-white text-[#382923] hover:border-[#382923]'
                }`}
                aria-label="Toggle Wishlist"
              >
                <Heart size={18} fill={wishlisted ? '#AF8B5C' : 'none'} />
              </button>
            </div>

            {!outOfStock && (
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full py-3.5 bg-[#EFE4D8] border border-[#D8BEA3] text-[#382923] text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 hover:bg-[#D8BEA3] transition-colors"
              >
                <Zap size={14} />
                <span>Buy Now</span>
              </button>
            )}
          </div>

          {/* Fabric, Care, Delivery & Returns */}
          <div className="pt-5 border-t border-[#EFE4D8] space-y-3.5 text-xs">
            <div className="flex items-start gap-3">
              <Sparkles size={16} className="text-[#AF8B5C] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#382923] uppercase tracking-wider mb-0.5">
                  Fabric &amp; Care
                </p>
                <p className="text-[#765548] leading-relaxed">
                  {product.fabric ? `${product.fabric}. ` : ''}
                  {product.careInstructions || product.fabricCare}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck size={16} className="text-[#AF8B5C] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#382923] uppercase tracking-wider mb-0.5">
                  Delivery
                </p>
                <p className="text-[#765548] leading-relaxed">{product.deliveryInfo}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw size={16} className="text-[#AF8B5C] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#382923] uppercase tracking-wider mb-0.5">
                  Returns &amp; Exchange
                </p>
                <p className="text-[#765548] leading-relaxed">
                  {product.returnInfo || 'Easy 14-day return or size exchange.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck size={16} className="text-[#AF8B5C] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#382923] uppercase tracking-wider mb-0.5">
                  Stock Status
                </p>
                <p className="text-[#765548]">
                  {outOfStock ? 'Currently Sold Out' : `${product.stock} pieces ready to dispatch`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-16 pt-12 border-t border-[#EFE4D8] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C]">Client Feedback</p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#382923]">Customer Reviews</h2>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="bg-white border border-[#EFE4D8] p-5 space-y-3">
              <h3 className="text-xs uppercase tracking-wider font-medium text-[#382923]">
                Write a Review
              </h3>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setReviewForm((f) => ({ ...f, rating: num }))}
                    aria-label={`Rate ${num} stars`}
                  >
                    <Star
                      size={18}
                      className={
                        num <= reviewForm.rating
                          ? 'text-[#AF8B5C] fill-[#AF8B5C]'
                          : 'text-[#D8BEA3]'
                      }
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Review headline (optional)"
                value={reviewForm.title}
                onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Share fit, fabric quality, and styling impressions..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-6 py-2.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-widest hover:bg-[#AF8B5C] disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="bg-white border border-[#EFE4D8] p-5 text-sm text-[#765548] space-y-3">
              <p>Sign in to share your review for this piece.</p>
              <Link
                to="/account"
                className="inline-block px-5 py-2 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-wider"
              >
                Sign In to Review
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white border border-[#EFE4D8] p-8 text-center text-sm text-[#765548]">
              No reviews yet for this piece. Be the first to review it after trying it!
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="bg-white border border-[#EFE4D8] p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-[#382923]">{r.userName}</span>
                    {r.verifiedPurchase && (
                      <span className="px-2 py-0.5 bg-[#EFE4D8] text-[10px] uppercase tracking-wider text-[#382923]">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={i < r.rating ? 'text-[#AF8B5C] fill-[#AF8B5C]' : 'text-[#D8BEA3]'}
                      />
                    ))}
                  </div>
                </div>
                {r.title && <p className="font-serif text-base text-[#382923]">{r.title}</p>}
                <p className="text-sm text-[#765548]">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#EFE4D8]">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1">
              Complete the Silhouette
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#382923]">You May Also Love</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {otherRecentlyViewed.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#EFE4D8]">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1">
              Your Browsing History
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#382923]">Recently Viewed</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {otherRecentlyViewed.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#382923]/60"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-[#FAF7F2] border border-[#D8BEA3] max-w-lg w-full p-6 sm:p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="absolute top-4 right-4 text-[#765548] hover:text-[#382923]"
              aria-label="Close Size Guide"
            >
              <X size={20} />
            </button>
            <h2 className="font-serif text-2xl text-[#382923] mb-4">Atelier Size Guide (Inches)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-[#EFE4D8] bg-white">
                <thead className="bg-[#EFE4D8] text-[#382923] uppercase tracking-wider">
                  <tr>
                    <th className="p-3">Size</th>
                    <th className="p-3">Bust</th>
                    <th className="p-3">Waist</th>
                    <th className="p-3">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE4D8]">
                  {[
                    ['XS', '32"', '25"', '35"'],
                    ['S', '34"', '27"', '37"'],
                    ['M', '36"', '29"', '39"'],
                    ['L', '38"', '31"', '41"'],
                    ['XL', '40"', '34"', '44"'],
                  ].map(([sz, b, w, h]) => (
                    <tr key={sz}>
                      <td className="p-3 font-medium">{sz}</td>
                      <td className="p-3">{b}</td>
                      <td className="p-3">{w}</td>
                      <td className="p-3">{h}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#382923]/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-[#382923] flex items-center justify-center"
            aria-label="Close zoom"
          >
            <X size={20} />
          </button>
          <img
            src={allImages[activeImage]}
            alt={product.name}
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
