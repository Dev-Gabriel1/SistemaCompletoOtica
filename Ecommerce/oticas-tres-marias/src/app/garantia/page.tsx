export default function WarrantyPage() {
    return (
        <div className="container mx-auto px-4 py-12 max-w-3xl">
            <h1 className="text-3xl font-display text-light-text mb-8">Garantia</h1>
            <div className="space-y-6 text-light-text/80 leading-relaxed">
                <p>
                    Todos os nossos produtos possuem garantia contra defeitos de fabricação.
                </p>
                <h2 className="text-xl font-bold text-gold-premium">1. Armações</h2>
                <p>
                    Garantia de 1 ano para defeitos de fabricação (soldas, charneiras, descascamento espontâneo). A garantia não cobre danos causados por mau uso, acidentes ou desgaste natural.
                </p>
                <h2 className="text-xl font-bold text-gold-premium">2. Lentes</h2>
                <p>
                    Garantia de adaptação de 3 meses. Caso não se adapte ao grau (mediante conferência), realizamos a troca das lentes sem custo adicional. Defeitos nos tratamentos (antirreflexo) possuem garantia de 1 ano.
                </p>
            </div>
        </div>
    );
}
