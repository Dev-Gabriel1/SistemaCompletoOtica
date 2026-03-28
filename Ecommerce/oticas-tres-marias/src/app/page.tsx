import { Button } from "@/presentation/components/ui/Button";
import { ArrowRight, Star, Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/presentation/components/ui/ProductCard";
import { HeroSlider } from "@/presentation/components/layout/HeroSlider";


export default async function Home() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*, product_media(url)")
    .neq("type", "lentes")
    .limit(3);
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header now in Layout */}

      <HeroSlider />


      {/* Featured Section */}
      <section className="py-24 bg-slate-50/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-sans font-bold text-slate-800 mb-4">Destaques da Semana</h2>
              <p className="text-slate-400 font-medium">Curadoria especial feita para você.</p>
            </div>
            <Button variant="link" className="text-gold-premium p-0 font-bold">Ver todos os produtos</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products && products.length > 0 ? (
              products.map((item) => (
                <ProductCard 
                  key={item.id} 
                  product={{
                    id: item.id,
                    name: item.title,
                    price: item.price_cents / 100,
                    category: item.type as any,
                    image: (item.product_media && item.product_media.length > 0) ? item.product_media[0].url : '/placeholder-glasses.jpg',
                    isNew: item.is_featured
                  } as any} 
                />
              ))
            ) : (
              <div className="col-span-1 md:col-span-3 text-center text-white/50 py-12">
                Nenhum produto cadastrado no banco de dados ainda. Acesse o painel interno para adicionar produtos!
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
