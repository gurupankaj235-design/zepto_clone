import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('zepto_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('zepto_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1, availableStock = Infinity) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.product_id === product.product_id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (availableStock !== undefined && availableStock !== null && newQty > availableStock) {
          return prevItems.map((item) =>
            item.product_id === product.product_id ? { ...item, quantity: availableStock } : item
          );
        }
        return prevItems.map((item) =>
          item.product_id === product.product_id ? { ...item, quantity: newQty } : item
        );
      }
      return [...prevItems, { ...product, quantity }];
    });
  };

  const updateQuantity = (productId, quantity, availableStock = Infinity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.product_id === productId) {
          const finalQty = availableStock && quantity > availableStock ? availableStock : quantity;
          return { ...item, quantity: finalQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.product_id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getItemQuantity = (productId) => {
    const item = cartItems.find((i) => i.product_id === productId);
    return item ? item.quantity : 0;
  };

  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const itemsSubtotal = cartItems.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);
  const deliveryFee = itemsSubtotal === 0 ? 0 : itemsSubtotal >= 199 ? 0 : 25;
  const handlingFee = itemsSubtotal === 0 ? 0 : 4;
  const finalTotal = itemsSubtotal + deliveryFee + handlingFee;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getItemQuantity,
        totalItemsCount,
        itemsSubtotal,
        deliveryFee,
        handlingFee,
        finalTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
