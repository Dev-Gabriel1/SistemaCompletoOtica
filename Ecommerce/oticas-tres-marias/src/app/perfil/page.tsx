"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { 
    User, 
    Package, 
    MapPin, 
    LogOut, 
    ChevronRight, 
    ShoppingBag, 
    Clock, 
    CheckCircle2, 
    AlertCircle, 
    Loader2,
    ArrowLeft,
    Phone,
    Mail,
    Calendar,
    Plus,
    Edit2,
    Save,
    X
} from "lucide-react";
import { Button } from "@/presentation/components/ui/Button";
import { Input } from "@/presentation/components/ui/Input";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface Order {
    id: string;
    created_at: string;
    total: number;
    status: string;
    payment_status: string;
    items: any[];
}

interface Address {
    id: string;
    label: string;
    address: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
}

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'info'>('orders');

    // Edit states
    const [isEditingEmail, setIsEditingEmail] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchUserData = async () => {
            const supabase = createSupabaseBrowser();
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                router.push("/login?redirect=/perfil");
                return;
            }

            const currentUser = session.user;
            setUser(currentUser);

            // Fetch Profile
            const { data: clientData } = await supabase
                .from('clients')
                .select('*')
                .eq('auth_user_id', currentUser.id)
                .maybeSingle();
            
            setProfile(clientData);
            if (clientData?.email) setNewEmail(clientData.email);

            if (clientData) {
                // Fetch Orders
                const { data: ordersData } = await supabase
                    .from('orders')
                    .select('*')
                    .eq('client_id', clientData.id)
                    .order('created_at', { ascending: false });
                
                setOrders(ordersData || []);

                // Fetch Addresses
                const { data: addressesData } = await supabase
                    .from('addresses')
                    .select('*')
                    .eq('client_id', clientData.id);
                
                setAddresses(addressesData || []);
            }

            setIsLoading(false);
        };

        fetchUserData();
    }, [router]);

    const handleSignOut = async () => {
        const supabase = createSupabaseBrowser();
        await supabase.auth.signOut();
        router.push("/");
    };

    const handleUpdateEmail = async () => {
        if (!newEmail || !profile) return;
        setIsSaving(true);
        try {
            const supabase = createSupabaseBrowser();
            const { error } = await supabase
                .from('clients')
                .update({ email: newEmail })
                .eq('id', profile.id);
            
            if (error) throw error;
            setProfile({ ...profile, email: newEmail });
            setIsEditingEmail(false);
        } catch (err: any) {
            alert("Erro ao atualizar e-mail: " + err.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-gold-premium animate-spin" />
                <p className="text-slate-400 font-semibold uppercase tracking-widest text-[10px]">Carregando seu Perfil</p>
            </div>
        );
    }

    const isInternalEmail = (email: string) => email?.toLowerCase().endsWith('@oticatresmarias.com.br');
    const displayEmail = profile?.email || (!isInternalEmail(user?.email) ? user?.email : null);

    const getStatusInfo = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed': return { label: 'Concluído', color: 'text-green-600 bg-green-50', icon: CheckCircle2 };
            case 'pending': return { label: 'Pendente', color: 'text-amber-600 bg-amber-50', icon: Clock };
            case 'cancelled': return { label: 'Cancelado', color: 'text-red-600 bg-red-50', icon: AlertCircle };
            default: return { label: status, color: 'text-slate-600 bg-slate-50', icon: Package };
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/30 pt-28 pb-20">
            <div className="container mx-auto px-4">
                <div className="max-w-6xl mx-auto space-y-8">
                    
                    {/* Hero Header */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.03)] flex flex-col md:flex-row justify-between items-center gap-8">
                        <div className="flex items-center gap-6">
                            <div className="w-24 h-24 bg-gradient-to-br from-gold-premium to-amber-600 rounded-[2rem] flex items-center justify-center text-white shadow-xl shadow-gold-premium/20">
                                <User className="w-12 h-12" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-sans font-semibold text-slate-800 tracking-tight">Olá, {profile?.name?.split(' ')[0] || 'Cliente'}</h1>
                                <p className="text-slate-400 font-medium tracking-tight">Gerencie sua conta e acompanhe seus pedidos.</p>
                                <div className="flex items-center gap-4 mt-2">
                                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                        <CheckCircle2 className="w-3 h-3 text-gold-premium" /> Cliente Verificado
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Button variant="outline" onClick={handleSignOut} className="rounded-2xl border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 hover:border-red-100 px-6 font-semibold shadow-sm transition-all">
                            <LogOut className="w-4 h-4 mr-2" /> Sair da Conta
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                        
                        {/* Sidebar Menu */}
                        <aside className="lg:col-span-1 space-y-2">
                            {[
                                { id: 'orders', label: 'Histórico de Pedidos', icon: Package },
                                { id: 'addresses', label: 'Endereços de Entrega', icon: MapPin },
                                { id: 'info', label: 'Minhas Informações', icon: User },
                            ].map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id as any)}
                                    className={cn(
                                        "w-full flex items-center justify-between p-5 rounded-3xl transition-all font-semibold text-sm",
                                        activeTab === item.id 
                                            ? "bg-gold-premium text-white shadow-xl shadow-gold-premium/40 translate-x-1" 
                                            : "bg-white text-slate-400 border border-slate-50 hover:border-gold-premium/30 hover:text-gold-premium hover:translate-x-1"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <item.icon className="w-5 h-5" />
                                        {item.label}
                                    </div>
                                    <ChevronRight className={cn("w-4 h-4 opacity-50", activeTab === item.id && "opacity-100")} />
                                </button>
                            ))}
                        </aside>

                        {/* Main Content Area */}
                        <main className="lg:col-span-3 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            
                            {activeTab === 'orders' && (
                                <div className="space-y-6">
                                    <h2 className="text-xl font-sans font-semibold text-slate-800 tracking-tight ml-2 border-b border-gold-premium/20 pb-4">Seus Pedidos</h2>
                                    {orders.length === 0 ? (
                                        <div className="bg-white p-20 rounded-[3rem] border border-slate-50 shadow-sm flex flex-col items-center justify-center text-center space-y-6">
                                            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 shadow-inner">
                                                <ShoppingBag className="w-10 h-10" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-xl text-slate-800">Sacola Vazia!</p>
                                                <p className="text-sm text-slate-400">Você ainda não realizou compras através deste site.</p>
                                            </div>
                                            <Link href="/catalogo">
                                                <Button className="rounded-2xl px-10 h-14 text-lg shadow-xl shadow-gold-premium/20 font-semibold">Explorar Produtos</Button>
                                            </Link>
                                        </div>
                                    ) : (
                                        orders.map(order => {
                                            const info = getStatusInfo(order.status);
                                            return (
                                                <div key={order.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden hover:shadow-lg hover:shadow-slate-200/50 transition-all group">
                                                    <div className="p-8 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/50">
                                                        <div className="flex items-center gap-5">
                                                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-gold-premium shadow-sm border border-slate-100 group-hover:scale-105 transition-transform">
                                                                <Package className="w-7 h-7" />
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] uppercase font-semibold text-slate-300 tracking-[0.2em] mb-1">Pedido #{order.id.slice(0, 8)}</p>
                                                                <p className="font-semibold text-slate-800">{new Date(order.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-6">
                                                            <span className={cn("px-5 py-2.5 rounded-2xl text-[10px] font-semibold uppercase tracking-widest flex items-center gap-2", info.color)}>
                                                                <info.icon className="w-4 h-4 shadow-sm" /> {info.label}
                                                            </span>
                                                            <p className="text-2xl font-sans font-semibold text-slate-800">
                                                                <span className="text-sm mr-1 font-semibold">R$</span>
                                                                {order.total.toLocaleString('pt-BR')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="p-8 flex flex-wrap gap-3 border-t border-slate-100 bg-white">
                                                        {order.items?.map((item: any, idx: number) => (
                                                            <div key={idx} className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm">
                                                                <p className="text-xs font-semibold text-slate-600">{item.item_name}</p>
                                                                <div className="w-px h-3 bg-slate-200 mx-1" />
                                                                <span className="text-[10px] font-semibold text-gold-premium tracking-tighter">QTD: {item.quantity}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            )}

                            {activeTab === 'addresses' && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center ml-2 border-b border-gold-premium/20 pb-4">
                                        <h2 className="text-xl font-sans font-semibold text-slate-800 tracking-tight">Endereços Salvos</h2>
                                        <Link href="/checkout">
                                            <Button variant="ghost" className="text-gold-premium font-semibold text-[10px] uppercase tracking-[0.2em] hover:bg-gold-premium/5 p-4 rounded-2xl transition-all">
                                                <Plus className="w-5 h-5 mr-3" /> Adicionar Novo
                                            </Button>
                                        </Link>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {addresses.map(addr => (
                                            <div key={addr.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative group hover:border-gold-premium/40 hover:-translate-y-1 transition-all">
                                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-6 group-hover:text-gold-premium transition-colors shadow-inner">
                                                    <MapPin className="w-6 h-6" />
                                                </div>
                                                <p className="font-semibold text-slate-800 text-lg mb-2">{addr.label || 'Endereço Local'}</p>
                                                <p className="text-sm text-slate-400 font-medium leading-relaxed mb-6">
                                                    {addr.address}, {addr.number}<br />
                                                    {addr.neighborhood}<br />
                                                    {addr.city} - {addr.state}
                                                </p>
                                                <Button size="sm" variant="ghost" className="w-full text-[10px] font-semibold uppercase tracking-widest border border-slate-50 text-slate-400 hover:text-gold-premium hover:bg-gold-premium/5 rounded-2xl h-12 transition-all">
                                                    Editar Endereço
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'info' && (
                                <div className="space-y-6">
                                    <h2 className="text-xl font-sans font-semibold text-slate-800 tracking-tight ml-2 border-b border-gold-premium/20 pb-4">Minhas Informações</h2>
                                    <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                            <div className="space-y-3">
                                                <p className="text-[10px] uppercase font-semibold text-slate-300 tracking-[0.2em] flex items-center gap-2">
                                                    <User className="w-3.5 h-3.5" /> Nome Completo
                                                </p>
                                                <p className="font-semibold text-slate-800 text-xl tracking-tight">{profile?.name || 'Não informado'}</p>
                                            </div>
                                            <div className="space-y-3">
                                                <p className="text-[10px] uppercase font-semibold text-slate-300 tracking-[0.2em] flex items-center gap-2">
                                                    <Phone className="w-3.5 h-3.5 text-green-500" /> WhatsApp Conectado
                                                </p>
                                                <p className="font-semibold text-slate-800 text-xl tracking-tight flex items-center gap-3">
                                                    {profile?.whatsapp || 'Não informado'}
                                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                                                </p>
                                            </div>
                                            <div className="space-y-3 relative group">
                                                <p className="text-[10px] uppercase font-semibold text-slate-300 tracking-[0.2em] flex items-center gap-2">
                                                    <Mail className="w-3.5 h-3.5 text-amber-500" /> Endereço de E-mail
                                                </p>
                                                {isEditingEmail ? (
                                                    <div className="flex gap-2 items-center animate-in fade-in zoom-in-95 duration-200 mt-2">
                                                        <Input 
                                                            value={newEmail} 
                                                            onChange={e => setNewEmail(e.target.value)} 
                                                            className="h-12 bg-slate-50 border-gold-premium/20 rounded-xl font-medium focus:bg-white" 
                                                            placeholder="seu@email.com"
                                                        />
                                                        <Button onClick={handleUpdateEmail} disabled={isSaving} className="bg-green-500 hover:bg-green-600 rounded-xl h-12 w-12 p-0 shadow-lg shadow-green-500/20">
                                                            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                                        </Button>
                                                        <button onClick={() => {setIsEditingEmail(false); setNewEmail(profile?.email || "");}} className="bg-slate-100 hover:bg-slate-200 rounded-xl h-12 w-12 flex items-center justify-center transition-colors">
                                                            <X className="w-5 h-5 text-slate-400" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-between">
                                                        <p className={cn("font-semibold text-xl tracking-tight", !displayEmail ? "text-slate-300 italic font-medium text-lg" : "text-slate-800")}>
                                                            {displayEmail || 'E-mail não cadastrado'}
                                                        </p>
                                                        <button 
                                                            onClick={() => setIsEditingEmail(true)}
                                                            className="p-2.5 bg-slate-50 text-slate-400 hover:text-gold-premium hover:bg-gold-premium/5 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                )}
                                                {!displayEmail && !isEditingEmail && (
                                                    <p className="text-[10px] text-amber-600 font-semibold bg-amber-50 px-3 py-1 rounded-full w-fit mt-1">Clique para cadastrar um e-mail</p>
                                                )}
                                            </div>
                                            <div className="space-y-3">
                                                <p className="text-[10px] uppercase font-semibold text-slate-300 tracking-[0.2em] flex items-center gap-2">
                                                    <Calendar className="w-3.5 h-3.5" /> Cadastro Realizado em
                                                </p>
                                                <p className="font-semibold text-slate-800 text-xl tracking-tight">
                                                    {new Date(profile?.created_at || user?.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="pt-10 border-t border-slate-50 flex flex-col md:flex-row gap-4">
                                            <Button variant="outline" className="rounded-2xl border-slate-100 text-slate-400 font-semibold text-[10px] uppercase tracking-widest h-14 px-8 hover:bg-slate-50 transition-all">Solicitar Exclusão de Dados</Button>
                                            <p className="text-[10px] text-slate-400 font-medium md:max-w-xs leading-relaxed italic">Suas informações estão protegidas por criptografia SSL de 256 bits conforme a LGPD.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
}
