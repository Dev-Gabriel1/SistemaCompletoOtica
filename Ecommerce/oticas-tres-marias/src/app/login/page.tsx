"use client";

import { useState, Suspense } from "react";
import { Button } from "@/presentation/components/ui/Button";
import { Input } from "@/presentation/components/ui/Input";
import { Label } from "@/presentation/components/ui/Label";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { Mail, MessageCircle, Lock, User, Loader2, ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("redirect") || "/catalogo";
    
    const [mode, setMode] = useState<"login" | "register">("login");
    const [loginType, setLoginType] = useState<"email" | "whatsapp">("whatsapp");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        whatsapp: "",
        password: ""
    });

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        
        const supabase = createSupabaseBrowser();
        
        try {
            const identifier = loginType === "email" 
                ? formData.email 
                : `${formData.whatsapp.replace(/\D/g, "")}@oticatresmarias.com.br`;

            if (mode === "login") {
                const { error: loginError } = await supabase.auth.signInWithPassword({
                    email: identifier,
                    password: formData.password,
                });
                if (loginError) throw loginError;
            } else {
                const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
                    email: identifier,
                    password: formData.password,
                    options: {
                        data: {
                            full_name: formData.name,
                            whatsapp: formData.whatsapp,
                        }
                    }
                });
                
                if (signUpError) throw signUpError;
                
                if (signUpData.user) {
                    const { error: profileError } = await supabase
                        .from('clients')
                        .upsert({
                            auth_user_id: signUpData.user.id,
                            name: formData.name,
                            whatsapp: formData.whatsapp,
                            email: formData.email || null,
                            status: 'active'
                        }, { onConflict: 'whatsapp' });
                    
                    if (profileError) console.error("Erro ao criar perfil:", profileError);
                }
            }

            router.push(redirectTo);
            router.refresh();
        } catch (err: any) {
            console.error("Erro na autenticação:", err);
            setError(err.message || "Ocorreu um erro inesperado.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50/50 p-4 relative overflow-hidden">
            {/* Background elements - Subtle Gradients for Light Mode */}
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
                 <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-gold-premium/30 rounded-full blur-[120px]" />
                 <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-gold-premium/10 rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-w-md z-10 space-y-6">
                <Link href="/catalogo" className="flex items-center text-sm text-slate-400 hover:text-gold-premium transition-colors mb-4 inline-flex font-medium">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Voltar para a loja
                </Link>

                <div className="bg-white p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 space-y-8 animate-in fade-in zoom-in-95 duration-500">
                    <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-gold-premium/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <ShieldCheck className="w-8 h-8 text-gold-premium" />
                        </div>
                        <h1 className="text-3xl font-display text-slate-800 tracking-tight">
                            {mode === "login" ? "Acesse sua Conta" : "Crie sua Conta"}
                        </h1>
                        <p className="text-slate-500 text-sm">
                            {mode === "login" 
                                ? "Entre para comprar com rapidez e segurança." 
                                : "Cadastre-se para aproveitar ofertas exclusivas."}
                        </p>
                    </div>

                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        <button 
                            onClick={() => setLoginType("whatsapp")}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all",
                                loginType === "whatsapp" ? "bg-white text-gold-premium shadow-sm" : "text-slate-500 hover:text-slate-800"
                            )}
                        >
                            <MessageCircle className="w-4 h-4" /> WhatsApp
                        </button>
                        <button 
                            onClick={() => setLoginType("email")}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all",
                                loginType === "email" ? "bg-white text-gold-premium shadow-sm" : "text-slate-500 hover:text-slate-800"
                            )}
                        >
                            <Mail className="w-4 h-4" /> E-mail
                        </button>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-4">
                        {mode === "register" && (
                            <div className="space-y-1">
                                <Label className="text-xs text-slate-400 font-bold ml-1 uppercase tracking-wider">Nome Completo</Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 w-5 h-5 text-slate-300" />
                                    <Input 
                                        className="pl-10 h-12 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl"
                                        placeholder="Seu nome completo"
                                        value={formData.name}
                                        onChange={e => setFormData({...formData, name: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-1">
                            <Label className="text-xs text-slate-400 font-bold ml-1 uppercase tracking-wider">
                                {loginType === "whatsapp" ? "WhatsApp" : "E-mail"}
                            </Label>
                            <div className="relative">
                                {loginType === "whatsapp" ? (
                                    <MessageCircle className="absolute left-3 top-3 w-5 h-5 text-slate-300" />
                                ) : (
                                    <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-300" />
                                )}
                                <Input 
                                    type={loginType === "email" ? "email" : "tel"}
                                    className="pl-10 h-12 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl"
                                    placeholder={loginType === "whatsapp" ? "(00) 99999-9999" : "seu@email.com"}
                                    value={loginType === "whatsapp" ? formData.whatsapp : formData.email}
                                    onChange={e => loginType === "whatsapp" 
                                        ? setFormData({...formData, whatsapp: e.target.value})
                                        : setFormData({...formData, email: e.target.value})
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs text-slate-400 font-bold ml-1 uppercase tracking-wider">Senha</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-300" />
                                <Input 
                                    type="password"
                                    className="pl-10 h-12 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={e => setFormData({...formData, password: e.target.value})}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-500 text-xs px-2 animate-in fade-in font-medium">
                                {error}
                            </div>
                        )}

                        <Button 
                            disabled={isLoading}
                            className="w-full h-14 text-lg shadow-xl shadow-gold-premium/20 mt-4 rounded-xl font-bold tracking-tight"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                            {mode === "login" ? "Entrar na Loja" : "Registrar Conta"}
                        </Button>
                    </form>

                    <div className="text-center text-sm">
                        {mode === "login" ? (
                            <p className="text-slate-500">
                                Ainda não tem conta?{" "}
                                <button onClick={() => setMode("register")} className="text-gold-premium font-bold hover:underline">Cadastre-se</button>
                            </p>
                        ) : (
                            <p className="text-slate-500">
                                Já tem uma conta?{" "}
                                <button onClick={() => setMode("login")} className="text-gold-premium font-bold hover:underline">Acesse agora</button>
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex flex-col items-center gap-4 py-4">
                    <p className="text-center text-xs text-slate-400 font-medium">
                        Segurança SSL 256-bit • Pagamento Protegido
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
                <Loader2 className="w-10 h-10 animate-spin text-gold-premium" />
            </div>
        }>
            <LoginContent />
        </Suspense>
    );
}
