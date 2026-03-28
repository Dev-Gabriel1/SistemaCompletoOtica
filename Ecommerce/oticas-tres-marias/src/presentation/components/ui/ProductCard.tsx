"use client";

import Link from "next/link";
import { Eye, ShoppingBag } from "lucide-react";
import { Button } from "@/presentation/components/ui/Button";
import { Product } from "@/core/domain/mock-products";
import { useCart } from "@/presentation/context/CartContext";

interface ProductCardProps {
    product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
    const { addItem } = useCart();
    return (
        <div className="group relative bg-secondary-black rounded-lg border border-white/5 overflow-hidden hover:border-gold-premium/30 transition-all duration-300 flex flex-col h-full">
            <div className="aspect-[4/3] bg-white flex items-center justify-center overflow-hidden relative">
                {product.image && product.image !== '/placeholder-glasses.jpg' ? (
                    <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <Eye className="w-12 h-12 text-white/10 group-hover:text-gold-premium/50 transition-colors" />
                )}

                {product.isNew && (
                    <div className="absolute top-4 right-4 bg-gold-premium text-black text-xs font-bold px-2 py-1 rounded">
                        NEW
                    </div>
                )}
            </div>

            <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-lg font-medium text-light-text font-display mb-1 truncate">
                    {product.name}
                </h3>
                <p className="text-sm text-light-text/60 mb-3">{product.description}</p>
                <div className="mt-auto">
                    <div className="mb-4">
                        <p className="text-gold-premium text-lg font-bold">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                        </p>
                        <p className="text-xs text-light-text/40">
                            10x de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price / 10)}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0 duration-300">
                        <Link href={`/produto/${product.id}`} className="w-full">
                            <Button variant="outline" size="sm" className="w-full">Ver Detalhes</Button>
                        </Link>
                        <Button 
                            onClick={() => addItem({
                                id: product.id,
                                name: product.name,
                                price: product.price,
                                image: product.image || "/placeholder-glasses.jpg",
                                quantity: 1
                            })}
                            size="sm" 
                            className="w-full bg-gold-premium text-black hover:bg-gold-premium/90 font-bold border-none transition-colors"
                        >
                            <ShoppingBag className="w-4 h-4 mr-2" />
                            Add
                        </Button>
                    </div>
                </div>
            </div>
        </div>

    );
}
