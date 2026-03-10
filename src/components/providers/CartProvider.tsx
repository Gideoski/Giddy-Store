'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity: number, size?: string, overridePrice?: number) => void;
  removeFromCart: (productId: string, size?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const { toast } = useToast();

  // Load cart from localStorage on initial render
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem('giddy-cart');
      if (storedCart) {
        setCartItems(JSON.parse(storedCart));
      }
    } catch (error) {
      console.error("Failed to parse cart from localStorage", error);
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('giddy-cart', JSON.stringify(cartItems));
    } catch (error) {
      console.error("Failed to save cart to localStorage", error);
    }
  }, [cartItems]);


  const addToCart = (product: Product, quantity: number, size?: string, overridePrice?: number) => {
    setCartItems(prevItems => {
      // For dynamic pricing, we check the product, size, AND price to avoid mixing variants
      const existingItem = prevItems.find(item => 
        item.product.id === product.id && 
        item.size === size && 
        (overridePrice === undefined || item.overridePrice === overridePrice)
      );
      
      if (existingItem) {
        return prevItems.map(item =>
          (item.product.id === product.id && item.size === size && item.overridePrice === existingItem.overridePrice)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevItems, { product, quantity, size, overridePrice }];
    });
    toast({
      title: 'Added to cart',
      description: `${product.name}${size ? ` (${size})` : ''} has been added to your cart.`,
    });
  };

  const removeFromCart = (productId: string, size?: string) => {
    setCartItems(prevItems => prevItems.filter(item => 
      !(item.product.id === productId && item.size === size)
    ));
     toast({
      title: 'Item removed',
      description: 'The item has been removed from your cart.',
      variant: 'destructive'
    });
  };

  const updateQuantity = (productId: string, quantity: number, size?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        (item.product.id === productId && item.size === size) ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.overridePrice !== undefined ? item.overridePrice : item.product.price;
      return total + price * item.quantity;
    }, 0);
  };

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
