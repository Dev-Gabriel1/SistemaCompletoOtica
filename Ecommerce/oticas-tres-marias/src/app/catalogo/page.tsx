"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { ProductCard } from "@/presentation/components/ui/ProductCard";
import { Button } from "@/presentation/components/ui/Button";
import { SlidersHorizontal, Search, X, Filter, ChevronDown } from "lucide-react";

type SortOption = "relevance" | "price-asc" | "price-desc" | "newest" | "best-selling";

function CatalogContent() {
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get("category");

    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    // Filters State
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategory);
    const [selectedGender, setSelectedGender] = useState<string | null>(null);
    const [selectedShape, setSelectedShape] = useState<string | null>(null);
    const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
    const [priceRange, setPriceRange] = useState<{ min: number, max: number } | null>(null);
    const [sortOption, setSortOption] = useState<SortOption>("relevance");
    
    const [dbProducts, setDbProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (initialCategory) setSelectedCategory(initialCategory);
    }, [initialCategory]);

    useEffect(() => {
        async function loadProducts() {
            setLoading(true);
            const supabase = createSupabaseBrowser();
            const { data, error } = await supabase.from("products").select("*, product_media(url)");
            if (data) setDbProducts(data);
            setLoading(false);
        }
        loadProducts();
    }, []);

    const filteredProducts = useMemo(() => {
        return dbProducts.filter((product) => {
            // NEVER show "lentes" purely in the public catalog view
            if (product.type === "lentes") return false;

            if (searchTerm && !product.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
            if (selectedCategory && product.type !== selectedCategory) return false;
            if (selectedGender && product.gender !== selectedGender) return false;
            if (selectedShape && product.frame_shape !== selectedShape) return false;
            
            // Material check (optional mapping logic later)
            // if (selectedMaterial && product.material !== selectedMaterial) return false;

            if (priceRange) {
                const p = product.price_cents / 100;
                if (p < priceRange.min || p > priceRange.max) return false;
            }

            return true;
        }).sort((a, b) => {
            if (sortOption === "price-asc") return a.price_cents - b.price_cents;
            if (sortOption === "price-desc") return b.price_cents - a.price_cents;
            if (sortOption === "newest") return b.id.localeCompare(a.id);
            return 0;
        });
    }, [dbProducts, searchTerm, selectedCategory, selectedGender, selectedShape, selectedMaterial, priceRange, sortOption]);

    const shapes = ["redondo", "quadrado", "aviador", "gatinho", "retangular", "esportivo"];
    const materials = ["acetato", "metal", "misto"];
    const genders = ["feminino", "masculino", "unissex"];

    // Mapping for cards
    const presentationProducts = filteredProducts.map((p) => ({
        id: p.id,
        name: p.title,
        price: p.price_cents / 100,
        category: p.type === 'grau' ? 'Armação de Grau' : p.type === 'sol' ? 'Óculos de Sol' : 'Outro',
        image: (p.product_media && p.product_media.length > 0) ? p.product_media[0].url : '/placeholder-glasses.jpg',
        isNew: p.is_featured
    }));

    return (
        <div className="container mx-auto px-4 py-8 lg:py-12 flex flex-col lg:flex-row gap-8">
            {/* MOBILE FILTER TOGGLE */}
            <div className="lg:hidden flex justify-between items-center mb-4">
                <h1 className="text-2xl font-display text-light-text">Catálogo</h1>
                <Button variant="outline" onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}>
                    <Filter className="w-5 h-5 mr-2" />
                    Filtros
                </Button>
            </div>

            {/* SIDEBAR FILTERS */}
            <aside className={`w-full lg:w-64 flex-shrink-0 space-y-8 ${isMobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
                {/* Search */}
                <div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-text/50" />
                        <input
                            type="text"
                            placeholder="Buscar modelos..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-secondary-black border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-light-text focus:outline-none focus:border-gold-premium transition-colors"
                        />
                    </div>
                </div>

                {/* Categories */}
                <div>
                    <h3 className="text-lg font-display text-light-text mb-4 border-b border-white/10 pb-2">Categoria</h3>
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <div className={`w-4 h-4 rounded-full border border-white/20 flex items-center justify-center ${selectedCategory === null ? 'border-gold-premium' : ''}`}>
                                {selectedCategory === null && <div className="w-2 h-2 rounded-full bg-gold-premium" />}
                            </div>
                            <input type="radio" checked={selectedCategory === null} onChange={() => setSelectedCategory(null)} className="hidden" />
                            <span className={`text-sm group-hover:text-gold-premium transition-colors ${selectedCategory === null ? 'text-light-text' : 'text-light-text/60'}`}>Todos</span>
                        </label>
                        {['grau', 'solar'].map((cat) => (
                            <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                                <div className={`w-4 h-4 rounded-full border border-white/20 flex items-center justify-center ${selectedCategory === cat ? 'border-gold-premium' : ''}`}>
                                    {selectedCategory === cat && <div className="w-2 h-2 rounded-full bg-gold-premium" />}
                                </div>
                                <input type="radio" checked={selectedCategory === cat} onChange={() => setSelectedCategory(cat)} className="hidden" />
                                <span className={`text-sm capitalize group-hover:text-gold-premium transition-colors ${selectedCategory === cat ? 'text-light-text' : 'text-light-text/60'}`}>{cat === 'grau' ? 'Armações de Grau' : 'Óculos de Sol'}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Gênero */}
                <div>
                    <h3 className="text-lg font-display text-light-text mb-4 border-b border-white/10 pb-2">Gênero</h3>
                    <div className="flex flex-wrap gap-2">
                        {genders.map((gender) => (
                            <button
                                key={gender}
                                onClick={() => setSelectedGender(selectedGender === gender ? null : gender)}
                                className={`text-xs px-3 py-1 rounded-full border transition-all ${selectedGender === gender ? 'bg-gold-premium text-black border-gold-premium' : 'bg-transparent text-light-text/60 border-white/10 hover:border-gold-premium/50'}`}
                            >
                                {gender.charAt(0).toUpperCase() + gender.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Formato */}
                <div>
                    <h3 className="text-lg font-display text-light-text mb-4 border-b border-white/10 pb-2">Formato</h3>
                    <div className="space-y-2">
                        {shapes.map((shape) => (
                            <label key={shape} className="flex items-center gap-2 cursor-pointer group">
                                <div className={`w-4 h-4 rounded border border-white/20 flex items-center justify-center ${selectedShape === shape ? 'border-gold-premium bg-gold-premium' : ''}`}>
                                    {selectedShape === shape && <X className="w-3 h-3 text-black" />}
                                </div>
                                <input type="checkbox" checked={selectedShape === shape} onChange={() => setSelectedShape(selectedShape === shape ? null : shape)} className="hidden" />
                                <span className={`text-sm capitalize group-hover:text-gold-premium transition-colors ${selectedShape === shape ? 'text-light-text' : 'text-light-text/60'}`}>{shape}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Material */}
                <div>
                    <h3 className="font-bold text-gold-premium mb-3 uppercase text-xs tracking-wider">Material</h3>
                    <div className="flex flex-wrap gap-2">
                        {materials.map((mat) => (
                            <button
                                key={mat}
                                onClick={() => setSelectedMaterial(selectedMaterial === mat ? null : mat)}
                                className={`text-xs px-3 py-1 rounded-full border transition-all ${selectedMaterial === mat ? 'bg-gold-premium text-black border-gold-premium' : 'bg-transparent text-light-text/60 border-white/10 hover:border-gold-premium/50'}`}
                            >
                                {mat.charAt(0).toUpperCase() + mat.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Price */}
                <div>
                    <h3 className="font-bold text-gold-premium mb-3 uppercase text-xs tracking-wider">Faixa de Preço</h3>
                    <div className="space-y-2 text-sm">
                        <button
                            onClick={() => setPriceRange(null)}
                            className={`block transition-colors hover:text-gold-premium ${priceRange === null ? 'text-gold-premium font-medium' : 'text-light-text/60'}`}
                        >Todas</button>
                        <button
                            onClick={() => setPriceRange({ min: 0, max: 500 })}
                            className={`block transition-colors hover:text-gold-premium ${priceRange?.max === 500 ? 'text-gold-premium font-medium' : 'text-light-text/60'}`}
                        >Até R$ 500</button>
                        <button
                            onClick={() => setPriceRange({ min: 501, max: 1000 })}
                            className={`block transition-colors hover:text-gold-premium ${priceRange?.max === 1000 ? 'text-gold-premium font-medium' : 'text-light-text/60'}`}
                        >R$ 500 - R$ 1.000</button>
                        <button
                            onClick={() => setPriceRange({ min: 1001, max: 2000 })}
                            className={`block transition-colors hover:text-gold-premium ${priceRange?.max === 2000 ? 'text-gold-premium font-medium' : 'text-light-text/60'}`}
                        >R$ 1.000 - R$ 2.000</button>
                        <button
                            onClick={() => setPriceRange({ min: 2001, max: 99999 })}
                            className={`block transition-colors hover:text-gold-premium ${priceRange?.min === 2001 ? 'text-gold-premium font-medium' : 'text-light-text/60'}`}
                        >Acima de R$ 2.000</button>
                    </div>
                </div>
            </aside>

            {/* PRODUCT GRID SECTION */}
            <div className="flex-1">
                {/* Header Row */}
                <div className="hidden lg:flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-display text-light-text">
                        {selectedCategory === 'grau' ? 'Armações de Grau' : selectedCategory === 'sol' ? 'Óculos de Sol' : 'Catálogo Completo'}
                    </h1>

                    <div className="flex items-center gap-4">
                        <span className="text-sm text-light-text/50">{filteredProducts.length} produtos</span>
                        <div className="relative">
                            <select
                                value={sortOption}
                                onChange={(e) => setSortOption(e.target.value as SortOption)}
                                className="appearance-none bg-secondary-black border border-white/10 rounded-lg pl-4 pr-10 py-2 text-sm text-light-text focus:outline-none focus:border-gold-premium cursor-pointer"
                            >
                                <option value="relevance">Relevância</option>
                                <option value="price-asc">Menor Preço</option>
                                <option value="price-desc">Maior Preço</option>
                                <option value="newest">Lançamentos</option>
                                <option value="best-selling">Mais Vendidos</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-text/50 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Mobile Results Count */}
                <div className="lg:hidden mb-6 text-sm text-light-text/50 flex justify-between items-center">
                    <span>{filteredProducts.length} produtos</span>
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold-premium"></div>
                    </div>
                ) : filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {presentationProducts.map((product) => (
                            <ProductCard key={product.id} product={product as any} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 text-light-text/50">
                        <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <h3 className="text-xl font-display mb-2">Nenhum produto encontrado</h3>
                        <p>Tente ajustar os filtros ou buscar por outro termo.</p>
                        <Button variant="outline" className="mt-6" onClick={() => {
                            setSearchTerm("");
                            setSelectedCategory(null);
                            setSelectedGender(null);
                            setSelectedShape(null);
                            setSelectedMaterial(null);
                            setPriceRange(null);
                        }}>
                            Limpar Filtros
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function CatalogPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold-premium"></div></div>}>
            <CatalogContent />
        </Suspense>
    );
}
