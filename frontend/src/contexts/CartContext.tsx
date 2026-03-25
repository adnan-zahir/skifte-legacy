import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "./AuthContext";
import { toast } from "react-hot-toast";
import type { CartItem } from "../types/cart";


export interface CartContextType {
  cartItems: CartItem[];
  addToCart: (
    productId: string,
    quantity?: number,
    size?: string,
    color?: string
  ) => Promise<void>;
  updateCartItem: (id: string, quantity: number) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading: authLoading } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await api.get("/cart");
      setCartItems(res.data as CartItem[]);
    } catch (err) {
      console.error("Failed to fetch cart", err);
      toast.error("Failed to fetch cart data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        fetchCart();
      } else {
        setCartItems([]);
      }
    }
  }, [authLoading, user]);

  const addToCart = async (
    productId: string,
    quantity = 1,
    size?: string,
    color?: string
  ) => {
    try {
      await api.post("/cart/add", { productId, quantity, size, color });
      toast.success("Item added to cart");
      await fetchCart();
    } catch (err) {
      console.error("Failed to add to cart", err);
      toast.error("Failed to add item");
    }
  };

  const updateCartItem = async (id: string, quantity: number) => {
    try {
      await api.put(`/cart/update/${id}`, { quantity });
      toast.success("Cart updated");
      await fetchCart();
    } catch (err) {
      console.error("Failed to update cart item", err);
      toast.error("Failed to update item");
    }
  };

  const removeFromCart = async (id: string) => {
    try {
      await api.delete(`/cart/remove/${id}`);
      toast.success("Item removed");
      await fetchCart();
    } catch (err) {
      console.error("Failed to remove cart item", err);
      toast.error("Failed to remove item");
    }
  };

  const clearCart = async () => {
    try {
      await api.delete("/cart/clear");
      toast.success("Cart cleared");
      await fetchCart();
    } catch (err) {
      console.error("Failed to clear cart", err);
      toast.error("Failed to clear cart");
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
