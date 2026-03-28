import Link from "next/link";
import { Button } from "@/presentation/components/ui/Button";
import { CheckCircle, MessageCircle, ShoppingBag } from "lucide-react";

export default function CheckoutSuccessPage() {
    return (
        <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center text-center min-h-[60vh]">
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6 animate-bounce">
                <CheckCircle className="w-10 h-10 text-green-500" />
            </div>

            <h1 className="text-3xl font-display text-light-text mb-2">Pedido Confirmado!</h1>
            <p className="text-light-text/60 mb-8 max-w-md">
                Obrigado por escolher a Óticas Três Marias. Seu pedido <span className="text-gold-premium font-bold">#1539</span> foi recebido com sucesso.
            </p>

            <div className="bg-secondary-black border border-white/5 rounded-lg p-6 w-full max-w-md mb-8 text-left">
                <h3 className="text-sm font-bold text-gold-premium mb-4 uppercase tracking-wider">Próximos Passos</h3>
                <ul className="space-y-4 text-sm text-light-text/80">
                    <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold">1</span>
                        <span>Análise de pagamento (Pix/Cartão).</span>
                    </li>
                    <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold">2</span>
                        <span>Conferência da receita (se enviada).</span>
                    </li>
                    <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold">3</span>
                        <span>Envio para produção e entrega.</span>
                    </li>
                </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                <Button className="w-full h-12 text-lg">
                    <ShoppingBag className="mr-2 w-5 h-5" />
                    Continuar Comprando
                </Button>
                <Button variant="outline" className="w-full h-12 text-lg border-green-600/50 text-green-500 hover:text-green-400 hover:bg-green-950/20">
                    <MessageCircle className="mr-2 w-5 h-5" />
                    Falar no WhatsApp
                </Button>
            </div>
        </div>
    );
}
