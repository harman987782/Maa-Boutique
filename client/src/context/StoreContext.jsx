import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../utils/api';

const StoreContext = createContext(null);

const CART_KEY = 'maa_boutique_cart';
const WISHLIST_KEY = 'maa_boutique_wishlist';

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toast, setToast] = useState(null);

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

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  async function refreshCatalog() {
    setCatalogLoading(true);
    try {
      const [prodData, catData] = await Promise.all([
        apiRequest('/products'),
        apiRequest('/categories'),
      ]);
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
    } catch (err) {
      console.error('Failed to load catalog:', err);
    } finally {
      setCatalogLoading(false);
    }
  }

  useEffect(() => {
    refreshCatalog();
  }, []);

  function showToast(message, type = 'success') {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  }

  function addToCart(product, options = {}) {
    const size = options.size || product.sizes?.[0] || 'M';
    const color = options.color || product.colors?.[0]?.name || 'Champagne';
    const quantity = Number(options.quantity || 1);
    const unitPrice = product.discountPrice ?? product.price;

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product._id && item.size === size && item.color === color
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0] || '/images/hero-banner.jpg',
          price: unitPrice,
          originalPrice: product.price,
          size,
          color,
          quantity,
        },
      ];
    });
    showToast(`Added "${product.name}" to your bag`);
  }

  function updateCartQuantity(productId, size, color, quantity) {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.size === size && item.color === color
          ? { ...item, quantity }
          : item
      )
    );
  }

  function removeFromCart(productId, size, color) {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size && item.color === color)
      )
    );
    showToast('Removed item from bag');
  }

  function clearCart() {
    setCart([]);
  }

  function toggleWishlist(product) {
    setWishlist((prev) => {
      const exists = prev.some((p) => p._id === product._id);
      if (exists) {
        showToast(`Removed "${product.name}" from wishlist`);
        return prev.filter((p) => p._id !== product._id);
      }
      showToast(`Saved "${product.name}" to wishlist`);
      return [...prev, product];
    });
  }

  function isInWishlist(productId) {
    return wishlist.some((p) => p._id === productId);
  }

  const cartStats = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= 200 ? 0 : 15;
    const total = subtotal + shipping;
    return { itemCount, subtotal, shipping, total };
  }, [cart]);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        catalogLoading,
        refreshCatalog,
        cart,
        cartStats,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isInWishlist,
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
