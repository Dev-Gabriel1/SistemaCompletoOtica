"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/presentation/components/ui/Button";
import { ShoppingBag, User, Menu, Moon, Sun, Search, Heart } from "lucide-react";
import { Input } from "@/presentation/components/ui/Input";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useCart } from "@/presentation/context/CartContext";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export function Header() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const { setIsCartOpen, items } = useCart();
    const [user, setUser] = useState<any>(null);
    
    // Calculate total quantity in cart
    const itemsCount = items.reduce((acc, item) => acc + item.quantity, 0);

    useEffect(() => {
        setMounted(true);
        const supabase = createSupabaseBrowser();
        
        // Check initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);
    return (
        <header className="fixed top-0 w-full z-50 transition-all duration-300 bg-slate-50/80 backdrop-blur-md border-b border-slate-100">
            <div className="container mx-auto px-4 h-20 flex justify-between items-center">
                {/* Logo */}
                <Link href="/" className="relative h-12 w-40 hover:opacity-90 transition-opacity">
                    <Image
                        src="/logo.png"
                        alt="Óticas Três Marias"
                        fill
                        className="object-contain object-left md:object-center"
                        priority
                    />
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
                    <Link href="/catalogo?category=solar" className="hover:text-gold-premium transition-colors">Óculos de Sol</Link>
                    <Link href="/catalogo?category=grau" className="hover:text-gold-premium transition-colors">Grau</Link>
                    <Link href="/lentes" className="hover:text-gold-premium transition-colors">Lentes</Link>
                    <Link href="/quem-somos" className="hover:text-gold-premium transition-colors">Sobre Nós</Link>
                    
                    {/* Search Bar */}
                    <div className="relative ml-4">
                        <Input 
                            placeholder="Buscar..." 
                            className="w-48 h-9 pl-4 pr-10 rounded-full bg-slate-100 border-none text-xs focus:ring-1 focus:ring-gold-premium/30 transition-all"
                        />
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    </div>
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex gap-2 items-center">
                        {mounted && (
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-light-text hover:text-gold-premium"
                                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                            >
                                {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                            </Button>
                        )}
                        <Link href={mounted && user ? "/perfil" : "/login"} passHref>
                            <Button variant="ghost" size="icon" className="text-slate-600 hover:text-gold-premium relative">
                                <User className="h-5 w-5" />
                                {mounted && user && (
                                    <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full border border-black" />
                                )}
                            </Button>
                        </Link>
                        <Button variant="ghost" size="icon" className="text-slate-600 hover:text-gold-premium">
                            <Heart className="h-5 w-5" />
                        </Button>
                        {mounted && (
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-light-text hover:text-gold-premium relative"
                                onClick={() => setIsCartOpen(true)}
                            >
                                <ShoppingBag className="h-5 w-5" />
                                {itemsCount > 0 && (
                                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-gold-premium rounded-full text-[10px] font-bold text-black flex items-center justify-center">
                                        {itemsCount}
                                    </span>
                                )}
                            </Button>
                        )}
                    </div>

                    {/* Mobile Menu Toggle (Placeholder for now) */}
                    <Button variant="ghost" size="icon" className="md:hidden text-light-text">
                        <Menu className="h-6 w-6" />
                    </Button>
                </div>
            </div>
        </header>
    );
}
