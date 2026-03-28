"use strict";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp() {
    return (
        <Link
            href="https://wa.me/5511999999999" // Replace with real number
            target="_blank"
            className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#20bd5a] hover:scale-110 transition-all duration-300 animate-bounce"
            aria-label="Fale conosco no WhatsApp"
        >
            <MessageCircle className="h-8 w-8 fill-current" />
            <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm">
                1
            </span>
        </Link>
    );
}
