import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google"; // [MODIFY] Changed fonts
import "./globals.css";
import { cn } from "@/lib/utils";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Óticas Três Marias | Elegância e Visão",
  description: "E-commerce exclusivo da Óticas Três Marias. Armações de alto padrão e lentes de qualidade.",
};

// ... imports kept same ...
import { Header } from "@/presentation/components/layout/Header";
import { Footer } from "@/presentation/components/layout/Footer";
import { FloatingWhatsApp } from "@/presentation/components/layout/FloatingWhatsApp";
import { ThemeProvider } from "@/components/ThemeProvider";
import { CartProvider } from "@/presentation/context/CartContext";
import { CartDrawer } from "@/presentation/components/ui/CartDrawer";
import { Toaster } from "sonner";

// ... existing code ...

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={cn(
          cinzel.variable,
          inter.variable,
          "antialiased min-h-screen flex flex-col"
        )}
      >
        <CartProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
            <Header />
            <main className="flex-grow pt-20">
              {children}
            </main>
            <CartDrawer />
            <Footer />
            <FloatingWhatsApp />
            <Toaster position="top-center" richColors />
          </ThemeProvider>
        </CartProvider>
      </body>
    </html>
  );
}
