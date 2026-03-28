"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type CartItem = {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    lens?: string;
};

type CartContextData = {
    items: CartItem[];
    addItem: (item: CartItem) => void;
    removeItem: (id: string, lens?: string) => void;
    clearCart: () => void;
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
    cartTotal: number;
};

const CartContext = createContext<CartContextData>({} as CartContextData);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const storedCart = localStorage.getItem("@TresMarias:cart");
        if (storedCart) {
            try {
                setItems(JSON.parse(storedCart));
            } catch (err) {
                console.error("Failed to parse cart", err);
            }
        }
    }, []);

    useEffect(() => {
        if (mounted) {
            localStorage.setItem("@TresMarias:cart", JSON.stringify(items));
        }
    }, [items, mounted]);

    const addItem = (newItem: CartItem) => {
        setItems(prev => {
            const existing = prev.find(i => i.id === newItem.id && i.lens === newItem.lens);
            if (existing) {
                return prev.map(i => 
                    i.id === newItem.id && i.lens === newItem.lens 
                        ? { ...i, quantity: i.quantity + newItem.quantity }
                        : i
                );
            }
            return [...prev, newItem];
        });
        setIsCartOpen(true); // Open drawer on auto-add
    };

    const removeItem = (id: string, lens?: string) => {
        setItems(prev => prev.filter(i => !(i.id === id && i.lens === lens)));
    };

    const clearCart = () => {
        setItems([]);
    };

    const cartTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{ items, addItem, removeItem, clearCart, isCartOpen, setIsCartOpen, cartTotal }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
