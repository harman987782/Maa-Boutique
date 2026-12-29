import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest, calculateCartTotals, resolveImageUrl } from '../utils/api';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const CART_KEY = 'maa_boutique_cart';
const WISHLIST_KEY = 'maa_boutique_wishlist';
const COUPON_KEY = 'maa_boutique_coupon';
const RECENT_KEY = 'maa_boutique_recent';

export function StoreProvider({ children }) {
  const { user } = useAuth();
  const prevUserIdRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toast, setToast] = useState(null);
  const [buyNowItem, setBuyNowItem] = useState(null);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(COUPON_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (appliedCoupon) localStorage.setItem(COUPON_KEY, JSON.stringify(appliedCoupon));
    else localStorage.removeItem(COUPON_KEY);
  }, [appliedCoupon]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  async function refreshCatalog() {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const [prodData, catData] = await Promise.all([
        apiRequest('/products?limit=200'),
        apiRequest('/categories'),
      ]);
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
    } catch (err) {
      setCatalogError(err.message || 'Unable to load product catalogue.');
    } finally {
      setCatalogLoading(false);
    }
  }

  useEffect(() => {
    refreshCatalog();
  }, []);

  // Synchronize guest cart & wishlist with MongoDB on login/session load
  useEffect(() => {
    const uid = user?._id || null;
    if (uid && prevUserIdRef.current !== uid) {
      prevUserIdRef.current = uid;
      const guestCart = cart;
      const guestWishlistIds = wishlist.map((p) => p._id).filter(Boolean);

      Promise.all([
        apiRequest('/cart/sync', {
          method: 'POST',
          body: JSON.stringify({ items: guestCart }),
        }).catch(() => null),
        apiRequest('/wishlist/sync', {
          method: 'POST',
          body: JSON.stringify({ productIds: guestWishlistIds }),
        }).catch(() => null),
      ]).then(([cartRes, wishRes]) => {
        if (cartRes?.cart) setCart(cartRes.cart);
        if (wishRes?.wishlist) setWishlist(wishRes.wishlist);
      });
    } else if (!uid) {
      prevUserIdRef.current = null;
    }
  }, [user]);

  function showToast(message, type = 'success') {
    const id = Date.now();
    setToast({ message, type, id });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }

  async function persistCartToServer(nextCart) {
    if (!user) return;
    try {
      const res = await apiRequest('/cart', {
        method: 'PUT',
        body: JSON.stringify({ items: nextCart }),
      });
      if (res?.cart) setCart(res.cart);
    } catch {
      // Keep local cart intact if transient network issue
    }
  }

  function addToCart(product, options = {}) {
    if (!product || product.stock <= 0) {
      showToast('This piece is currently out of stock.', 'error');
      return false;
    }
    const size = options.size || product.sizes?.[0] || 'M';
    const color = options.color || product.colors?.[0]?.name || 'Champagne';
    const matchedColor = (product.colors || []).find((c) => c.name === color);
    const variantImage = resolveImageUrl(
      matchedColor?.image || product.images?.[0] || '/images/hero-mobile.jpg'
    );
    const quantity = Math.max(1, Number(options.quantity || 1));
    const unitPrice = product.discountPrice ?? product.price;
    const maxStock = Number(product.stock || 99);

    let nextCart = [];
    let capped = false;
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product._id && item.size === size && item.color === color
      );
      if (idx > -1) {
        const updated = [...prev];
        const desired = updated[idx].quantity + quantity;
        if (desired > maxStock) capped = true;
        updated[idx] = {
          ...updated[idx],
          stock: maxStock,
          quantity: Math.min(maxStock, desired),
        };
        nextCart = updated;
        return updated;
      }
      if (quantity > maxStock) capped = true;
      nextCart = [
        ...prev,
        {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          image: variantImage,
          price: unitPrice,
          originalPrice: product.price,
          stock: maxStock,
          size,
          color,
          quantity: Math.min(maxStock, quantity),
        },
      ];
      return nextCart;
    });

    if (capped) {
      showToast(`Maximum available stock (${maxStock}) added for "${product.name}".`);
    } else {
      showToast(`Added "${product.name}" to your bag`);
    }
    persistCartToServer(nextCart);
    return true;
  }

  function updateCartQuantity(productId, size, color, quantity) {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    let nextCart = [];
    let capped = false;
    setCart((prev) => {
      nextCart = prev.map((item) => {
        if (item.productId === productId && item.size === size && item.color === color) {
          const liveProduct = products.find((p) => p._id === productId);
          const maxStock = liveProduct?.stock ?? item.stock ?? 99;
          if (quantity > maxStock) capped = true;
          return { ...item, stock: maxStock, quantity: Math.min(maxStock, quantity) };
        }
        return item;
      });
      return nextCart;
    });
    if (capped) showToast('Reached maximum available stock for this piece.', 'error');
    persistCartToServer(nextCart);
  }

  function removeFromCart(productId, size, color) {
    let nextCart = [];
    setCart((prev) => {
      nextCart = prev.filter(
        (item) => !(item.productId === productId && item.size === size && item.color === color)
      );
      return nextCart;
    });
    showToast('Removed item from bag');
    persistCartToServer(nextCart);
  }

  function clearCart() {
    setCart([]);
    setAppliedCoupon(null);
    if (user) {
      apiRequest('/cart', { method: 'DELETE' }).catch(() => {});
    }
  }

  async function toggleWishlist(product) {
    const exists = wishlist.some((p) => p._id === product._id);
    setWishlist((prev) =>
      exists ? prev.filter((p) => p._id !== product._id) : [...prev, product]
    );
    showToast(
      exists ? `Removed "${product.name}" from wishlist` : `Saved "${product.name}" to wishlist`
    );

    if (user) {
      try {
        const res = await apiRequest('/wishlist/toggle', {
          method: 'POST',
          body: JSON.stringify({ productId: product._id }),
        });
        if (res?.wishlist) setWishlist(res.wishlist);
      } catch {
        // Keep optimistic state if offline
      }
    }
  }

  function isInWishlist(productId) {
    return wishlist.some((p) => p._id === productId);
  }

  function trackRecentlyViewed(product) {
    if (!product?._id) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p._id !== product._id);
      return [product, ...filtered].slice(0, 6);
    });
  }

  const cartStats = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const rawSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.type === 'percentage') {
        discount = Math.round((rawSubtotal * appliedCoupon.value) / 100);
        if (appliedCoupon.maxDiscount) discount = Math.min(discount, appliedCoupon.maxDiscount);
      } else {
        discount = Math.round(appliedCoupon.value);
      }
      discount = Math.min(rawSubtotal, discount);
    }

    const totals = calculateCartTotals(rawSubtotal, discount);
    return { itemCount, ...totals };
  }, [cart, appliedCoupon]);

  async function applyCoupon(code) {
    const res = await apiRequest('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal: cartStats.subtotal }),
    });
    setAppliedCoupon(res.coupon);
    showToast(`Coupon "${res.coupon.code}" applied!`);
    return res;
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  }

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        catalogLoading,
        catalogError,
        refreshCatalog,
        cart,
        cartStats,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        buyNowItem,
        setBuyNowItem,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        wishlist,
        toggleWishlist,
        isInWishlist,
        recentlyViewed,
        trackRecentlyViewed,
        quickViewProduct,
        setQuickViewProduct,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
