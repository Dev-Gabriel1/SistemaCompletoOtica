"use client";

import React, { useEffect } from "react";
import { useCart } from "@/presentation/context/CartContext";
import { X, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "./Button";
import Link from "next/link";
import Image from "next/image";

export function CartDrawer() {
    const { isCartOpen, setIsCartOpen, items, removeItem, cartTotal } = useCart();

    // Prevent body scroll when open
    useEffect(() => {
        if (isCartOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        }
    }, [isCartOpen]);

    if (!isCartOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex justify-end">
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={() => setIsCartOpen(false)}
            />
            
            <div className="relative w-full max-w-md bg-premium-black h-full shadow-2xl flex flex-col animate-in slide-in-from-right-full duration-300 border-l border-white/10">
                <div className="flex items-center justify-between p-6 border-b border-white/5">
                    <h2 className="text-xl font-display text-gold-premium flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5" />
                        Seu Carrinho
                    </h2>
                    <button 
                        onClick={() => setIsCartOpen(false)}
                        className="text-light-text hover:text-white transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-light-text/60 gap-4">
                            <ShoppingBag className="w-12 h-12 opacity-20" />
                            <p>Seu carrinho está vazio.</p>
                            <Button variant="outline" onClick={() => setIsCartOpen(false)}>Continuar Comprando</Button>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={`${item.id}-${item.lens}`} className="flex gap-4 p-4 rounded-lg bg-secondary-black border border-white/5 relative">
                                <div className="w-20 h-20 relative bg-white/5 rounded-md overflow-hidden flex-shrink-0">
                                    {item.image ? (
                                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <ShoppingBag className="w-6 h-6 text-white/20" />
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex-1 pr-8">
                                    <h3 className="text-sm font-bold text-light-text line-clamp-2">{item.name}</h3>
                                    {item.lens && (
                                        <p className="text-xs text-light-text/60 mt-1 line-clamp-1">{item.lens}</p>
                                    )}
                                    <div className="flex justify-between items-end mt-2">
                                        <span className="text-sm text-gold-premium font-medium">
                                            R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                        <span className="text-xs text-light-text/60">Qtd: {item.quantity}</span>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => removeItem(item.id, item.lens)}
                                    className="absolute top-4 right-4 text-light-text/40 hover:text-red-500 transition-colors"
                                    title="Remover"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="p-6 border-t border-white/5 bg-secondary-black space-y-4">
                        <div className="flex justify-between items-center text-light-text">
                            <span className="font-medium">Total</span>
                            <span className="text-2xl font-bold text-gold-premium">
                                R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                        <p className="text-xs text-light-text/60 text-center">Frete e descontos calculados no checkout.</p>
                        
                        <Link href="/checkout" passHref onClick={() => setIsCartOpen(false)}>
                            <Button size="lg" className="w-full text-lg shadow-[0_0_15px_rgba(212,180,98,0.2)] hover:shadow-[0_0_25px_rgba(212,180,98,0.4)]">
                                Finalizar Pedido
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
