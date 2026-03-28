import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function Auth({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) return toast.error("Preencha e-mail e senha.");
        setLoading(true);
        try {
            if (isLogin) {
                const user = await base44.auth.login(email, password);
                if (user) {
                    toast.success("Acesso Permitido!");
                    onLogin(user);
                }
            } else {
                if (!name) return toast.error("Preencha o seu nome completo.");
                const user = await base44.auth.register(email, password, name);
                if (user) {
                    toast.success("Conta criada e credencial Admin ativada!");
                    onLogin(user);
                }
            }
        } catch (error) {
            toast.error(error.message || "Erro de autenticação.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Admin<span className="text-indigo-600">Panel</span>
                    </h1>
                    <p className="text-slate-500 mt-2 text-sm">
                        {"Integração Supabase Secure Auth"}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <Input
                                type="text"
                                placeholder="Seu Nome Completo"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}
                    <div>
                        <Input
                            type="email"
                            placeholder="Email Administrativo"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <Input
                            type="password"
                            placeholder="Senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    
                    <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
                        {loading ? "Processando no Banco..." : (isLogin ? "Fazer Login" : "Registrar-se como Gestor")}
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm text-slate-500">
                    <button 
                        onClick={() => setIsLogin(!isLogin)} 
                        className="text-indigo-600 font-medium hover:underline"
                        type="button"
                    >
                        {isLogin 
                            ? "Primeiro acesso? Cadastre-se." 
                            : "Já tem credenciais? Entre aqui."}
                    </button>
                </div>
            </div>
        </div>
    );
}
