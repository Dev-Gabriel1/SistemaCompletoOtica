"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/presentation/components/ui/Button";

const slides = [
    {
        id: 1,
        tag: "MAIS VENDIDOS",
        title1: "Armações em",
        title2: "Titânio Leve",
        description: "Conforto absoluto e durabilidade para o seu dia a dia.",
        buttonText: "Comprar Agora",
        image: null // Transparent logic like in the screenshot
    },
    {
        id: 2,
        tag: "NOVA COLEÇÃO",
        title1: "Estilo &",
        title2: "Proteção Solar",
        description: "Lentes com tecnologia alemã para máxima nitidez visual.",
        buttonText: "Ver Modelos",
        image: null
    }
];

export function HeroSlider() {
    const [current, setCurrent] = useState(0);

    const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length);
    const prevSlide = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

    useEffect(() => {
        const timer = setInterval(nextSlide, 8000);
        return () => clearInterval(timer);
    }, []);

    return (
        <section className="relative h-[85vh] min-h-[500px] w-full bg-slate-50 overflow-hidden flex items-center">
            
            {/* Background elements */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-100/50 to-slate-50 pointer-events-none" />

            <AnimatePresence mode="wait">
                <motion.div
                    key={current}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="container mx-auto px-4 relative z-10 text-center"
                >
                    <div className="flex flex-col items-center max-w-4xl mx-auto">
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold-premium/30 bg-gold-premium/5 text-gold-premium text-[10px] font-black tracking-[0.2em] mb-8"
                        >
                            ★ {slides[current].tag}
                        </motion.div>

                        <h2 className="flex flex-col gap-2 mb-8">
                            <span className="text-4xl md:text-6xl font-sans font-medium text-slate-800 tracking-tight leading-none">
                                {slides[current].title1}
                            </span>
                            <span className="text-6xl md:text-9xl font-display font-bold text-gold-premium italic tracking-tighter leading-tight">
                                {slides[current].title2}
                            </span>
                        </h2>

                        <p className="text-lg md:text-xl text-slate-400 font-medium mb-12 max-w-xl">
                            {slides[current].description}
                        </p>

                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Button className="bg-gold-premium hover:bg-gold-premium/90 text-white px-10 h-16 rounded-xl text-lg font-bold shadow-xl shadow-gold-premium/20 group">
                                {slides[current].buttonText}
                                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </motion.div>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Navigation Arrows */}
            <button 
                onClick={prevSlide}
                className="absolute left-8 top-1/2 -translate-y-1/2 p-4 text-slate-300 hover:text-gold-premium transition-colors hidden md:block"
            >
                <ChevronLeft className="w-10 h-10" />
            </button>
            <button 
                onClick={nextSlide}
                className="absolute right-8 top-1/2 -translate-y-1/2 p-4 text-slate-300 hover:text-gold-premium transition-colors hidden md:block"
            >
                <ChevronRight className="w-10 h-10" />
            </button>

            {/* Pagination Indicators */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-3">
                {slides.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrent(idx)}
                        className={`h-1.5 transition-all rounded-full ${idx === current ? "w-12 bg-gold-premium" : "w-6 bg-slate-200 hover:bg-slate-300"}`}
                    />
                ))}
            </div>
        </section>
    );
}
