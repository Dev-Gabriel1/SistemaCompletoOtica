import Link from "next/link";
import { Facebook, Instagram, Phone } from "lucide-react";

export function Footer() {
    return (
        <footer className="bg-secondary-black border-t border-white/5 text-light-text/60 pt-16 pb-8">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    {/* Brand Column */}
                    <div className="space-y-4">
                        <h3 className="text-xl font-display text-gold-premium">Óticas Três Marias</h3>
                        <p className="text-sm">
                            Elegância e qualidade para quem vê o mundo de forma única. Tradição e modernidade em cada detalhe.
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="hover:text-gold-premium transition-colors"><Instagram className="h-5 w-5" /></a>
                            <a href="#" className="hover:text-gold-premium transition-colors"><Facebook className="h-5 w-5" /></a>
                        </div>
                    </div>

                    {/* Links Column */}
                    <div>
                        <h4 className="font-bold text-light-text mb-4 uppercase text-xs tracking-wider">Navegação</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/catalogo" className="hover:text-gold-premium transition-colors">Coleção Solar</Link></li>
                            <li><Link href="/catalogo" className="hover:text-gold-premium transition-colors">Armações de Grau</Link></li>
                            <li><Link href="/lentes" className="hover:text-gold-premium transition-colors">Nossas Lentes</Link></li>
                            <li><Link href="/quem-somos" className="hover:text-gold-premium transition-colors">A Marca</Link></li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div>
                        <h4 className="font-bold text-light-text mb-4 uppercase text-xs tracking-wider">Atendimento</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/contato" className="hover:text-gold-premium transition-colors">Fale Conosco</Link></li>
                            <li><Link href="/trocas" className="hover:text-gold-premium transition-colors">Trocas e Devoluções</Link></li>
                            <li><Link href="/garantia" className="hover:text-gold-premium transition-colors">Garantia</Link></li>
                            <li><Link href="/politica" className="hover:text-gold-premium transition-colors">Política de Privacidade</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="font-bold text-light-text mb-4 uppercase text-xs tracking-wider">Contato</h4>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-start gap-3">
                                <Phone className="h-5 w-5 text-gold-premium" />
                                <span>
                                    (11) 99999-9999<br />
                                    contato@oticastresmarias.com.br
                                </span>
                            </li>
                            <li className="text-xs text-light-text/40">
                                Segunda a Sexta: 9h às 19h<br />
                                Sábado: 9h às 14h
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 text-center text-xs text-light-text/30">
                    <p>&copy; {new Date().getFullYear()} Óticas Três Marias. Todos os direitos reservados.</p>
                </div>
            </div>
        </footer>
    );
}
