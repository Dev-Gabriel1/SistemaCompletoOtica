import { Button } from "@/presentation/components/ui/Button";
import { Check, Eye, Glasses, Shield, Sun } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function LensesPage() {
    const supabase = await createClient();
    
    // Buscar todas as lentes cadastradas
    const { data: lenses } = await supabase
        .from("products")
        .select("*")
        .eq("type", "lentes")
        .eq("is_active", true);

    const groups = [
        { id: 'visao_simples', title: 'Visão Simples (Monofocal)', icon: Eye },
        { id: 'multifocal', title: 'Multifocais (Progressivas)', icon: Glasses },
        { id: 'tratamento', title: 'Tratamentos Premium', icon: Shield },
    ];

    const getIcon = (type: string) => {
        switch (type) {
            case 'eye': return <Eye className="w-8 h-8 text-gold-premium/20" />;
            case 'glasses': return <Glasses className="w-8 h-8 text-gold-premium/20" />;
            case 'shield': return <Shield className="w-8 h-8 text-gold-premium/20" />;
            case 'sun': return <Sun className="w-8 h-8 text-gold-premium/20" />;
            default: return <Eye className="w-8 h-8 text-gold-premium/20" />;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20">
            <div className="container mx-auto px-4">
                {/* Header da Página */}
                <div className="max-w-3xl mx-auto text-center mb-20">
                    <h1 className="text-4xl md:text-5xl font-display text-slate-900 mb-6 drop-shadow-sm">Nossas Lentes</h1>
                    <p className="text-slate-500 text-lg md:text-xl font-light">
                        Tecnologia de ponta e tratamentos exclusivos para garantir a melhor experiência visual para o seu dia a dia.
                    </p>
                </div>

                {/* Seções por Grupo */}
                <div className="space-y-24">
                    {groups.map((group) => {
                        const groupLenses = lenses?.filter(l => l.metadata?.group === group.id) || [];
                        
                        if (groupLenses.length === 0) return null;

                        return (
                            <section key={group.id} className="animate-slide-up">
                                <div className="flex items-center gap-4 mb-10 border-b border-slate-200 pb-4">
                                    <group.icon className="w-6 h-6 text-gold-premium" />
                                    <h2 className="text-2xl md:text-3xl font-display text-slate-800">{group.title}</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {groupLenses.map((lens) => (
                                        <div key={lens.id} className="group bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-500 border border-slate-100 flex flex-col relative overflow-hidden">
                                            {/* Subtle Decorative Icon */}
                                            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                                {getIcon(lens.metadata?.icon || 'eye')}
                                            </div>

                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-slate-900 mb-2">{lens.title}</h3>
                                                <p className="text-sm text-slate-500 mb-6 font-light leading-relaxed">
                                                    {lens.description}
                                                </p>

                                                {/* Features List */}
                                                <ul className="space-y-3 mb-8">
                                                    {(lens.metadata?.features || []).map((feature: string, idx: number) => (
                                                        <li key={idx} className="flex items-center gap-3 text-sm text-slate-600">
                                                            <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
                                                                <Check className="w-3 h-3 text-emerald-500" />
                                                            </div>
                                                            {feature}
                                                        </li>
                                                    ))}
                                                </ul>

                                                {/* Recommendation Box */}
                                                {lens.metadata?.recommendation && (
                                                    <div className="bg-slate-50 rounded-2xl p-4 mb-8">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">RECOMENDADO PARA</span>
                                                        <p className="text-sm text-slate-600 font-medium leading-snug">
                                                            {lens.metadata.recommendation}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Price and Action */}
                                            <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">A partir de</span>
                                                    <span className="text-2xl font-display text-gold-premium">
                                                        {lens.price_cents > 0 ? `+ R$ ${(lens.price_cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'Incluso'}
                                                    </span>
                                                </div>
                                                <Button variant="ghost" className="rounded-full hover:bg-gold-premium/5 text-gold-premium font-bold tracking-tight">
                                                    Ver Detalhes
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>

                {/* Footer / CTA Section */}
                <div className="mt-32 p-12 bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 border border-slate-100 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gold-premium/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />
                    <div className="relative z-10">
                        <h3 className="text-3xl font-display text-slate-900 mb-4">Dúvidas sobre o seu grau?</h3>
                        <p className="text-slate-500 mb-8 max-w-2xl mx-auto text-lg font-light">
                            Nossos especialistas analisam sua receita e indicam a lente ideal para sua necessidade e estilo de vida.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Button size="lg" className="bg-gold-premium hover:bg-gold-dark text-white px-10 h-14 text-base font-bold shadow-lg shadow-gold-premium/20 transition-all rounded-full">
                                Falar no WhatsApp
                            </Button>
                            <Button variant="outline" size="lg" className="border-slate-200 text-slate-600 px-10 h-14 text-base font-medium rounded-full">
                                Ver Catálogo Completo
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
