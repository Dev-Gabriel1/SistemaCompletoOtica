import { Button } from "@/presentation/components/ui/Button";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
    return (
        <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-display text-light-text mb-8 text-center">Fale Conosco</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
                {/* Contact Info */}
                <div className="space-y-8">
                    <div className="bg-secondary-black p-8 rounded-lg border border-white/5 space-y-6">
                        <div className="flex items-start gap-4">
                            <Phone className="w-6 h-6 text-gold-premium mt-1" />
                            <div>
                                <h3 className="font-display text-lg text-light-text mb-1">Telefone & WhatsApp</h3>
                                <p className="text-light-text/60">(11) 99999-9999</p>
                                <p className="text-light-text/60">(11) 3333-3333</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <Mail className="w-6 h-6 text-gold-premium mt-1" />
                            <div>
                                <h3 className="font-display text-lg text-light-text mb-1">E-mail</h3>
                                <p className="text-light-text/60">contato@oticastresmarias.com.br</p>
                                <p className="text-light-text/60">sac@oticastresmarias.com.br</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <MapPin className="w-6 h-6 text-gold-premium mt-1" />
                            <div>
                                <h3 className="font-display text-lg text-light-text mb-1">Loja Física</h3>
                                <p className="text-light-text/60">
                                    Rua das Óticas, 123 - Centro<br />
                                    São Paulo - SP<br />
                                    CEP: 01000-000
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="bg-secondary-black p-8 rounded-lg border border-white/5">
                    <form className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-light-text mb-2">Nome Completo</label>
                            <input type="text" className="w-full bg-premium-black border border-white/10 rounded-md p-3 text-light-text focus:border-gold-premium outline-none transition-colors" placeholder="Seu nome" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-light-text mb-2">E-mail</label>
                            <input type="email" className="w-full bg-premium-black border border-white/10 rounded-md p-3 text-light-text focus:border-gold-premium outline-none transition-colors" placeholder="seu@email.com" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-light-text mb-2">Mensagem</label>
                            <textarea rows={4} className="w-full bg-premium-black border border-white/10 rounded-md p-3 text-light-text focus:border-gold-premium outline-none transition-colors" placeholder="Como podemos ajudar?" />
                        </div>

                        <Button className="w-full" size="lg">Enviar Mensagem</Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
