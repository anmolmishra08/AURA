import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
const CART_KEY = 'aura_cart_items';

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    if (!product || product.stock <= 0) {
      toast.error('This product is currently out of stock');
      return;
    }

    const existing = items.find((item) => item._id === product._id);
    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (nextQty > product.stock) {
        toast.error(`Only ${product.stock} units available in stock`);
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item._id === product._id ? { ...item, quantity: nextQty, stock: product.stock } : item
        )
      );
      toast.success(`Updated "${product.name}" quantity in cart`);
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} units available in stock`);
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        stock: product.stock,
        quantity,
      },
    ]);
    toast.success(`Added "${product.name}" to cart`);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    const target = items.find((item) => item._id === productId);
    if (!target) return;

    if (quantity > target.stock) {
      toast.error(`Only ${target.stock} units available`);
      return;
    }

    setItems((prev) =>
      prev.map((item) => (item._id === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item._id !== productId));
    toast.success('Removed item from cart');
  };

  const removeItems = (productIds = []) => {
    const idSet = new Set(productIds.map(String));
    setItems((prev) => prev.filter((item) => !idSet.has(String(item._id))));
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem(CART_KEY);
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        removeItems,
        clearCart,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
