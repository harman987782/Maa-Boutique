import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  Sparkles,
  Minus,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { apiRequest, formatPrice } from '../utils/api';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/products/${slug}`)
      .then((data) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setActiveImage(0);
        setSelectedSize(data.product.sizes?.[0] || 'M');
        setSelectedColor(data.product.colors?.[0]?.name || 'Champagne');
        setQuantity(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] bg-[#E8D5C4]/40 animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-[#E8D5C4]/40 w-3/4 animate-pulse" />
            <div className="h-6 bg-[#E8D5C4]/40 w-1/3 animate-pulse" />
            <div className="h-32 bg-[#E8D5C4]/40 w-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#3D302B] mb-3">Piece Not Found</h1>
        <p className="text-sm text-[#6E5D55] mb-6">
          This garment may have sold out or moved to our seasonal archive.
        </p>
        <Link
          to="/shop"
          className="px-7 py-3 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em]"
        >
          Return to Boutique
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/hero-banner.jpg'];
  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const wishlisted = isInWishlist(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 page-transition">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#6E5D55] uppercase tracking-wider mb-8">
        <Link to="/" className="hover:text-[#3D302B]">
          Home
        </Link>
        <ChevronRight size={13} />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[#3D302B]">
          {product.category}
        </Link>
        <ChevronRight size={13} />
        <span className="text-[#3D302B] truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-[3/4] w-16 sm:w-full overflow-hidden border transition-all ${
                    activeImage === idx
                      ? 'border-[#3D302B] ring-1 ring-[#3D302B]'
                      : 'border-[#E6DDD3] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 aspect-[3/4] bg-[#E8D5C4]/25 overflow-hidden border border-[#E6DDD3]">
            <img
              src={images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Purchase Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3 border-b border-[#E6DDD3] pb-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.22em] text-[#C5A477] font-medium">
                {product.category}
              </span>
              <div className="flex items-center gap-1.5 text-xs">
                <Star size={14} className="text-[#C5A477] fill-[#C5A477]" />
                <span className="font-medium">{product.rating}</span>
                <span className="text-[#6E5D55]">({product.numReviews} reviews)</span>
              </div>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-semibold text-[#3D302B]">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#6E5D55] line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="px-2.5 py-0.5 bg-[#E8D5C4] text-[#3D302B] text-[11px] uppercase tracking-wider font-medium">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-[#6E5D55] leading-relaxed">{product.description}</p>

          {/* Color Selector */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#3D302B] mb-2.5">
                Color: <span className="text-[#6E5D55]">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      selectedColor === c.name
                        ? 'border-[#3D302B] scale-110'
                        : 'border-[#D8BBA8]'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes?.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs uppercase tracking-[0.18em] text-[#3D302B]">
                  Select Size: <span className="text-[#6E5D55]">{selectedSize}</span>
                </p>
                <span className="text-[11px] text-[#6E5D55]">True to Atelier Fit</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[48px] px-4 py-2.5 text-xs uppercase tracking-wider border transition-colors ${
                      selectedSize === size
                        ? 'bg-[#3D302B] text-[#F8F5F0] border-[#3D302B]'
                        : 'bg-[#FBF9F6] text-[#3D302B] border-[#D8BBA8] hover:border-[#3D302B]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Add to Bag */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="flex items-center border border-[#D8BBA8] bg-[#FBF9F6] w-fit">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-3 text-[#3D302B] hover:bg-[#E8D5C4]/50"
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span className="px-4 text-sm font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                className="px-3.5 py-3 text-[#3D302B] hover:bg-[#E8D5C4]/50"
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() =>
                addToCart(product, { size: selectedSize, color: selectedColor, quantity })
              }
              className="flex-1 py-3.5 px-6 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 hover:bg-[#C5A477] transition-colors disabled:opacity-50"
            >
              <ShoppingBag size={16} />
              <span>{product.stock === 0 ? 'Sold Out' : 'Add to Shopping Bag'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`px-4 py-3.5 border transition-colors flex items-center justify-center ${
                wishlisted
                  ? 'border-[#3D302B] bg-[#3D302B] text-[#C5A477]'
                  : 'border-[#D8BBA8] text-[#3D302B] hover:border-[#3D302B]'
              }`}
              aria-label="Save to Wishlist"
            >
              <Heart size={18} fill={wishlisted ? '#C5A477' : 'none'} />
            </button>
          </div>

          {/* Fabric & Delivery Details */}
          <div className="pt-6 border-t border-[#E6DDD3] space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Sparkles size={17} className="text-[#C5A477] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#3D302B] text-xs uppercase tracking-wider mb-0.5">
                  Fabric &amp; Care
                </p>
                <p className="text-[#6E5D55] text-xs leading-relaxed">{product.fabricCare}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck size={17} className="text-[#C5A477] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#3D302B] text-xs uppercase tracking-wider mb-0.5">
                  Delivery &amp; Returns
                </p>
                <p className="text-[#6E5D55] text-xs leading-relaxed">{product.deliveryInfo}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck size={17} className="text-[#C5A477] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#3D302B] text-xs uppercase tracking-wider mb-0.5">
                  Atelier Availability
                </p>
                <p className="text-[#6E5D55] text-xs">
                  {product.stock > 0 ? `${product.stock} pieces ready to dispatch` : 'Currently sold out'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E6DDD3]">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-1">
              Complete the Silhouette
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#3D302B]">You May Also Love</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
