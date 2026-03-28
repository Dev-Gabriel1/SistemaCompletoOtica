import Image from "next/image";

export default function AboutPage() {
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto text-center mb-16">
                <h1 className="text-4xl md:text-5xl font-display text-light-text mb-6">Nossa História</h1>
                <p className="text-light-text/60 text-lg leading-relaxed">
                    Fundada com o propósito de unir saúde visual e elegância, a Óticas Três Marias nasceu da paixão por óculos que não apenas corrigem a visão, mas expressam personalidade.
                </p>
            </div>

            <div className="relative aspect-video w-full max-w-5xl mx-auto rounded-xl overflow-hidden mb-16 border border-white/10">
                {/* Placeholder for Store/Team Image */}
                <div className="absolute inset-0 bg-secondary-black flex items-center justify-center text-light-text/20">
                    Imagem Institucional da Loja
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                <div>
                    <h3 className="text-2xl font-display text-gold-premium mb-4">Missão</h3>
                    <p className="text-light-text/60">Proporcionar qualidade de vida através da visão, com produtos que elevam a autoestima e o estilo de cada cliente.</p>
                </div>
                <div>
                    <h3 className="text-2xl font-display text-gold-premium mb-4">Visão</h3>
                    <p className="text-light-text/60">Ser referência nacional em ótica de luxo acessível, reconhecida pela excelência no atendimento e curadoria de produtos.</p>
                </div>
                <div>
                    <h3 className="text-2xl font-display text-gold-premium mb-4">Valores</h3>
                    <p className="text-light-text/60">Transparência, sofisticação, inovação e compromisso com a saúde ocular de nossos clientes.</p>
                </div>
            </div>
        </div>
    );
}
