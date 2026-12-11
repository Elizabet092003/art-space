import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE = 'artspace_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE) || '[]'); } catch { return []; }
  });
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('artspace_fav_v1') || '[]'); } catch { return []; }
  });

  useEffect(() => { localStorage.setItem(STORAGE, JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem('artspace_fav_v1', JSON.stringify(favorites)); }, [favorites]);

  const add = useCallback((session, exhibition) => {
    setItems((prev) => {
      const found = prev.find((i) => i.sessionId === session.id);
      if (found) return prev.map((i) => i.sessionId === session.id ? { ...i, quantity: Math.min(6, i.quantity + 1) } : i);
      return [...prev, {
        sessionId: session.id,
        exhibitionId: exhibition.id,
        title: exhibition.title,
        museum: exhibition.museum?.title || '',
        startsAt: session.startsAt,
        hall: session.hall,
        price: session.price,
        image: exhibition.image,
        quantity: 1
      }];
    });
  }, []);

  const remove = useCallback((sessionId) => setItems((prev) => prev.filter((i) => i.sessionId !== sessionId)), []);
  const setQty = useCallback((sessionId, q) => setItems((prev) => prev.map((i) => i.sessionId === sessionId ? { ...i, quantity: Math.max(1, Math.min(6, q)) } : i)), []);
  const clear = useCallback(() => setItems([]), []);

  const toggleFav = useCallback((id) => setFavorites((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]), []);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  const value = useMemo(() => ({ items, add, remove, setQty, clear, total, count, favorites, toggleFav }), [items, add, remove, setQty, clear, total, count, favorites, toggleFav]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart вне CartProvider');
  return ctx;
};
