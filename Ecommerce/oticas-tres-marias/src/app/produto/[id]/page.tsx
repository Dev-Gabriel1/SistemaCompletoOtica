"use client";

import { useState, use, useEffect } from "react";
import { Button } from "@/presentation/components/ui/Button";
import { Check, MessageCircle, ShieldCheck, Truck, Star, ChevronLeft, ChevronRight, Share2, Eye, Loader2, ShoppingBag } from "lucide-react";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { useCart } from "@/presentation/context/CartContext";

interface ProductPageProps {
    params: Promise<{ id: string }>;
}

export default function ProductPage({ params }: ProductPageProps) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;

    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // State
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedVariant, setSelectedVariant] = useState<any>(null);
    const [lensOptions, setLensOptions] = useState<any[]>([]);
    const [selectedLens, setSelectedLens] = useState<string | null>(null);

    const { addItem } = useCart();

    useEffect(() => {
        async function loadProduct() {
            try {
                const supabase = createSupabaseBrowser();
                const { data, error } = await supabase.from("products").select("*, product_media(url)").eq("id", id).single();
                
                if (data && !error) {
                    const mapped = {
                        id: data.id,
                        name: data.title,
                        price: data.price_cents / 100,
                        category: data.type,
                        images: (data.product_media && data.product_media.length > 0) ? data.product_media.map((m:any) => m.url) : ["/placeholder-glasses.jpg"],
                        description: data.description,
                        benefits: ["Ajuste ergonômico", "Durabilidade superior", "Estilo atemporal"],
                        reviews: [],
                        variants: [{ color: data.color_primary, hex: "#333333" }]
                    };
                    setProduct(mapped);
                    setSelectedVariant(mapped.variants[0]);
                }

                // Carregar Lentes Dinâmicas diretamente do catálogo de produtos
                const { data: lenses, error: lensError } = await supabase
                    .from("products")
                    .select("*")
                    .eq("type", "lentes")
                    .eq("is_active", true);

                if (lenses && !lensError) {
                    setLensOptions(lenses.map(l => ({
                        id: l.id,
                        name: l.title,
                        price: (l.price_cents || 0) / 100,
                        benefit: l.metadata?.recommendation || l.metadata?.sub_tech || "Qualidade superior"
                    })));
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        loadProduct();
    }, [id]);


    if (loading) {
        return <div className="min-h-screen flex items-center justify-center pt-20"><Loader2 className="w-8 h-8 animate-spin text-gold-premium" /></div>;
    }

    if (!product) {
        notFound();
    }

    const totalPrice = product.price + (selectedLens ? lensOptions.find(l => l.id === selectedLens)?.price || 0 : 0);

    return (
        <div className="container mx-auto px-4 py-8 lg:py-12">
            <div className="flex flex-col lg:flex-row gap-12">

                {/* GALERIA DE FOTOS */}
                <div className="w-full lg:w-3/5">
                    {/* Desktop Main Image / Mobile Swipe Area */}
                    <div className="relative aspect-[4/3] bg-white rounded-xl overflow-hidden mb-4 border border-white/5 flex items-center justify-center group">
                        {product.images[selectedImage] && product.images[selectedImage] !== '/placeholder-glasses.jpg' ? (
                            <img 
                                src={product.images[selectedImage]} 
                                alt={product.name} 
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <Eye className="w-32 h-32 text-light-text/10" />
                        )}

                        {/* Navigation Arrows */}
                        <button
                            onClick={() => setSelectedImage((prev) => (prev > 0 ? prev - 1 : product.images.length - 1))}
                            className="absolute left-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <ChevronLeft />
                        </button>
                        <button
                            onClick={() => setSelectedImage((prev) => (prev < product.images.length - 1 ? prev + 1 : 0))}
                            className="absolute right-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <ChevronRight />
                        </button>

                        <div className="absolute top-4 right-4">
                            <Button variant="ghost" size="icon" className="rounded-full bg-black/20 hover:bg-gold-premium hover:text-black">
                                <Share2 className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>

                    {/* Thumbnails */}
                    <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                        {product.images.map((img: string, idx: number) => (
                            <button
                                key={idx}
                                onClick={() => setSelectedImage(idx)}
                                className={cn(
                                    "w-24 h-24 flex-shrink-0 bg-white rounded-lg border flex items-center justify-center transition-all",
                                    selectedImage === idx ? "border-gold-premium ring-1 ring-gold-premium" : "border-white/10 hover:border-gold-premium/50"
                                )}
                            >
                                {img && img !== '/placeholder-glasses.jpg' ? (
                                    <img src={img} alt="thumbnail" className="w-full h-full object-cover rounded-lg" />
                                ) : (
                                    <Eye className="w-8 h-8 text-light-text/20" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* PROVA SOCIAL (REVIEWS) */}
                    <div className="mt-12 border-t border-white/5 pt-8">
                        <h3 className="text-xl font-display text-light-text mb-6">Avaliações de Clientes</h3>
                        <div className="space-y-6">
                            {product.reviews.length > 0 ? product.reviews.map((review: any) => (
                                <div key={review.id} className="bg-secondary-black/50 p-4 rounded-lg">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="flex text-gold-premium">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={cn("w-4 h-4", i < review.rating ? "fill-current" : "text-gray-600")} />
                                            ))}
                                        </div>
                                        <span className="font-bold text-sm text-light-text">{review.user}</span>
                                    </div>
                                    <p className="text-light-text/60 text-sm">"{review.comment}"</p>
                                </div>
                            )) : (
                                <p className="text-light-text/40 italic">Seja o primeiro a avaliar este produto exclusivo.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* INFO DO PRODUTO */}
                <div className="w-full lg:w-2/5 space-y-8">
                    <div>
                        <div className="flex justify-between items-start mb-2">
                            <div className="text-gold-premium text-xs font-bold uppercase tracking-wider">
                                {product.category === 'sol' ? 'Óculos de Sol' : product.category === 'grau' ? 'Armação de Grau' : 'Lentes'}
                            </div>
                            <div className="bg-green-500/10 text-green-500 text-xs px-2 py-1 rounded flex items-center gap-1">
                                <Check className="w-3 h-3" /> Em Estoque
                            </div>
                        </div>

                        <h1 className="text-3xl lg:text-4xl font-display text-light-text mb-2 animate-fade-in">{product.name}</h1>

                        <div className="flex items-center gap-2 mb-6">
                            <div className="flex text-gold-premium">
                                <Star className="w-4 h-4 fill-current" />
                                <Star className="w-4 h-4 fill-current" />
                                <Star className="w-4 h-4 fill-current" />
                                <Star className="w-4 h-4 fill-current" />
                                <Star className="w-4 h-4 fill-current" />
                            </div>
                            <span className="text-sm text-light-text/60">({product.reviews.length} avaliações)</span>
                        </div>

                        <div className="bg-secondary-black p-4 rounded-lg flex items-center justify-between border border-white/5 mb-6">
                            <div>
                                <span className="text-3xl font-bold text-light-text block">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPrice)}
                                </span>
                                <span className="text-sm text-light-text/60">
                                    em até 10x de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPrice / 10)}
                                </span>
                            </div>
                            <div className="text-right">
                                <span className="text-xs text-green-500 font-bold block">5% OFF no PIX</span>
                            </div>
                        </div>
                    </div>

                    {/* SELEÇÃO DE VARIAÇÃO */}
                    {product.variants.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-light-text mb-3">Cor: <span className="text-gold-premium font-normal">{selectedVariant?.color}</span></h3>
                            <div className="flex gap-3">
                                {product.variants.map((variant: any) => (
                                    <button
                                        key={variant.color}
                                        onClick={() => setSelectedVariant(variant)}
                                        className={cn(
                                            "w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all",
                                            selectedVariant?.color === variant.color ? "border-gold-premium scale-110" : "border-transparent hover:scale-105"
                                        )}
                                        style={{ backgroundColor: variant.hex }}
                                        aria-label={`Selecionar cor ${variant.color}`}
                                    >
                                        {selectedVariant?.color === variant.color && <Check className={cn("w-5 h-5", variant.color === "Preto" ? "text-white" : "text-black")} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* PARA QUEM É ESTE MODELO (Benefícios) */}
                    <div className="bg-secondary-black/30 rounded-lg p-4 border border-white/5">
                        <h3 className="text-sm font-bold text-light-text mb-3 flex items-center gap-2"><Star className="w-4 h-4 text-gold-premium" /> Por que escolher este modelo?</h3>
                        <ul className="space-y-2">
                            {product.benefits.map((benefit: string, index: number) => (
                                <li key={index} className="text-sm text-light-text/80 flex items-start gap-2">
                                    <Check className="w-4 h-4 text-gold-premium mt-0.5 flex-shrink-0" />
                                    {benefit}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* SELEÇÃO DE LENTES (Apenas para grau e se houver lentes cadastradas) */}
                    {product.category === 'grau' && lensOptions.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-light-text mb-3">Adicionar Lentes (Opcional)</h3>
                            <div className="space-y-3">
                                {lensOptions.map((lens) => (
                                    <button
                                        key={lens.id}
                                        onClick={() => setSelectedLens(selectedLens === lens.id ? null : lens.id)}
                                        className={cn(
                                            "w-full text-left p-3 rounded-lg border transition-all flex justify-between items-center group",
                                            selectedLens === lens.id
                                                ? "bg-gold-premium/10 border-gold-premium ring-1 ring-gold-premium"
                                                : "bg-secondary-black border-white/10 hover:border-gold-premium/30"
                                        )}
                                    >
                                        <div>
                                            <div className="font-medium text-light-text group-hover:text-gold-premium transition-colors">{lens.name}</div>
                                            <div className="text-xs text-light-text/60">{lens.benefit}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm text-gold-premium font-bold">
                                                + {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lens.price)}
                                            </div>
                                            {selectedLens === lens.id && <Check className="w-4 h-4 text-gold-premium ml-auto mt-1" />}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}


                    {/* AÇÕES (CTAs) */}
                    <div className="flex flex-col gap-3 pt-4">
                        <Button 
                            onClick={() => addItem({
                                id: product.id,
                                name: product.name,
                                price: totalPrice,
                                image: product.images[0],
                                quantity: 1,
                                lens: selectedLens ? lensOptions.find((l) => l.id === selectedLens)?.name : undefined,
                            })}
                            size="lg" 
                            className="w-full text-lg h-14 shadow-[0_0_20px_rgba(212,180,98,0.3)] hover:shadow-[0_0_30px_rgba(212,180,98,0.5)] transition-shadow"
                        >
                            <ShoppingBag className="w-5 h-5 mr-2" />
                            Adicionar ao Carrinho
                        </Button>
                        <Button variant="outline" size="lg" className="w-full h-12 border-green-600/50 text-green-500 hover:text-green-400 hover:bg-green-950/20 hover:border-green-500">
                            <MessageCircle className="mr-2 h-5 w-5" />
                            Tirar dúvidas no WhatsApp
                        </Button>
                    </div>

                    {/* INFO EXTRA / GARANTIA */}
                    <div className="grid grid-cols-2 gap-4 text-xs text-light-text/50 pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2">
                            <Truck className="h-4 w-4 text-gold-premium" />
                            <span>Entrega em até 5 dias úteis</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-gold-premium" />
                            <span>Garantia de 1 ano e Troca Grátis</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
