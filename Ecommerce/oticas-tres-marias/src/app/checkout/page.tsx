"use client";

import { useState, useEffect } from "react";
import { Button } from "@/presentation/components/ui/Button";
import { Input } from "@/presentation/components/ui/Input";
import { Label } from "@/presentation/components/ui/Label";
import { ChevronDown, ChevronUp, CreditCard, ShoppingBag, Truck, Upload, MessageCircle, QrCode, Loader2, Pencil, MapPin, CheckCircle2, Plus, LogOut, ArrowLeft, Info, Clock } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCart } from "@/presentation/context/CartContext";
import Image from "next/image";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import Link from "next/link";

interface Address {
    id: string;
    label: string | null;
    zip_code: string | null;
    address: string | null;
    number: string | null;
    complement: string | null;
    reference: string | null;
    neighborhood: string | null;
    city: string | null;
    state: string | null;
}

export default function CheckoutPage() {
    const router = useRouter();
    const { items, cartTotal, clearCart } = useCart();
    
    const [isSummaryOpen, setIsSummaryOpen] = useState(false);
    const [hasPrescription, setHasPrescription] = useState<boolean | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | null>(null);

    // Auth & Profile states
    const [user, setUser] = useState<any>(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [clientId, setClientId] = useState<string | null>(null);

    // Form states
    const [formData, setFormData] = useState({
         name: '',
         whatsapp: '',
         email: '',
         cep: '',
         address: '',
         number: '',
         complement: '',
         reference: '',
         bairro: '',
         cidade: '',
         estado: ''
    });
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [step, setStep] = useState(1); // 1: Endereço, 2: Pagamento
    const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string | 'new' | null>(null);
    const [pixData, setPixData] = useState<any>(null);
    const [showPixModal, setShowPixModal] = useState(false);

    // 1. Verificar Autenticação
    useEffect(() => {
        const checkAuth = async () => {
            const supabase = createSupabaseBrowser();
            const { data: { session } } = await supabase.auth.getSession();
            
            if (!session) {
                router.push(`/login?redirect=/checkout`);
                return;
            }

            const currentUser = session.user;
            setUser(currentUser);
            
            // Buscar Perfil do Cliente vinculado ao Auth
            const { data: client } = await supabase
                .from('clients')
                .select('*')
                .eq('auth_user_id', currentUser.id)
                .maybeSingle();

            if (client) {
                setClientId(client.id);
                setFormData(prev => ({
                    ...prev,
                    name: client.name || currentUser.user_metadata?.full_name || '',
                    whatsapp: client.whatsapp || currentUser.user_metadata?.whatsapp || '',
                    email: client.email || currentUser.email || ''
                }));

                // Buscar endereços
                const { data: addresses } = await supabase
                    .from('addresses')
                    .select('*')
                    .eq('client_id', client.id);
                
                if (addresses && addresses.length > 0) {
                    setSavedAddresses(addresses);
                    setSelectedAddressId(addresses[0].id);
                    const addr = addresses[0];
                    setFormData(prev => ({
                        ...prev,
                        cep: addr.zip_code || '',
                        address: addr.address || '',
                        number: addr.number || '',
                        complement: addr.complement || '',
                        reference: addr.reference || '',
                        bairro: addr.neighborhood || '',
                        cidade: addr.city || '',
                        estado: addr.state || ''
                    }));
                } else {
                    setSelectedAddressId('new');
                }
            } else {
                setFormData(prev => ({
                    ...prev,
                    name: currentUser.user_metadata?.full_name || '',
                    whatsapp: currentUser.user_metadata?.whatsapp || '',
                    email: currentUser.email || ''
                }));
                setSelectedAddressId('new');
            }
            
            setIsCheckingAuth(false);
        };

        checkAuth();
    }, [router]);

    const handleSaveAddress = async () => {
        if (!formData.name || !formData.whatsapp || !formData.address || !formData.cidade || !formData.number) {
            alert('Por favor, preencha todos os campos obrigatórios (*).');
            return;
        }

        setIsSubmitting(true);
        try {
            const supabase = createSupabaseBrowser();
            
            let cid = clientId;
            if (!cid) {
                const { data: clientData, error: clientError } = await supabase
                    .from('clients')
                    .upsert({
                        auth_user_id: user.id,
                        name: formData.name,
                        whatsapp: formData.whatsapp,
                        email: formData.email,
                        status: 'active'
                    }, { onConflict: 'whatsapp' })
                    .select('id')
                    .single();

                if (clientError) throw clientError;
                cid = clientData.id;
                setClientId(cid);
            }

            if (selectedAddressId === 'new') {
                const { data: newAddr, error: addrError } = await supabase
                    .from('addresses')
                    .insert({
                        client_id: cid,
                        label: 'Novo Endereço',
                        zip_code: formData.cep,
                        address: formData.address,
                        number: formData.number,
                        complement: formData.complement,
                        reference: formData.reference,
                        neighborhood: formData.bairro,
                        city: formData.cidade,
                        state: formData.estado
                    })
                    .select('id')
                    .single();
                
                if (addrError) throw addrError;
                if (newAddr) setSelectedAddressId(newAddr.id);
            }

            setStep(2);
            window.scrollTo(0, 0);
        } catch (error: any) {
            console.error("Erro ao processar endereço:", error);
            alert(`Erro: ${error.message || JSON.stringify(error)}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFinishOrder = async () => {
        if (!clientId || !paymentMethod) return;

        setIsSubmitting(true);
        try {
            const supabase = createSupabaseBrowser();
            const finalTotal = paymentMethod === 'pix' ? cartTotal * 0.95 : cartTotal;

            // 1. Criar Pedido no Supabase como Pendente
            const orderPayload = {
                client_id: clientId,
                client_name: formData.name,
                customer_name: formData.name,
                customer_whatsapp: formData.whatsapp,
                customer_email: formData.email,
                shipping_address_json: JSON.stringify({
                    address: formData.address,
                    number: formData.number,
                    complement: formData.complement,
                    reference: formData.reference,
                    cep: formData.cep,
                    bairro: formData.bairro,
                    cidade: formData.cidade,
                    estado: formData.estado
                }),
                items: items.map(cartItem => ({
                    item_id: cartItem.id,
                    item_name: cartItem.name + (cartItem.lens ? ` c/ ${cartItem.lens}` : ''),
                    quantity: cartItem.quantity,
                    unit_price: cartItem.price,
                    total: cartItem.price * cartItem.quantity
                })),
                subtotal: cartTotal,
                subtotal_cents: Math.round(cartTotal * 100),
                total: finalTotal,
                total_cents: Math.round(finalTotal * 100),
                payment_method: paymentMethod === 'pix' ? 'pix' : 'card',
                payment_status: 'pending',
                status: 'processing' // Em processamento
            };

            const { data: order, error: orderError } = await supabase.from('orders').insert(orderPayload).select().single();
            if (orderError) throw orderError;

            // 2. Chamar API de Pagamento (Mercado Pago)
            const mpResponse = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: items,
                    paymentMethod: paymentMethod,
                    customer: {
                        name: formData.name,
                        email: formData.email,
                        orderId: order.id
                    }
                })
            });

            const mpData = await mpResponse.json();

            if (mpData.error) throw new Error(mpData.error);

            // Redirecionar para o Checkout Seguro do Mercado Pago (Independente do método)
            if (mpData.init_point) {
                window.location.href = mpData.init_point;
            } else {
                throw new Error("Ponto de inicialização não encontrado.");
            }
            
        } catch (error: any) {
            console.error("Erro na finalização:", error);
            alert(`Erro no Pagamento: ${error?.message || "Tente novamente mais tarde."}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isCheckingAuth) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-gold-premium animate-spin" />
                <p className="text-slate-400 font-semibold uppercase tracking-widest text-[10px]">Verificando Segurança</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50 pb-20">
            {/* Nav */}
            <header className="bg-white border-b border-slate-100 py-6 sticky top-0 z-50 shadow-sm shadow-slate-200/20">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/catalogo" className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400 group">
                            <ArrowLeft className="w-5 h-5 group-hover:text-gold-premium" />
                        </Link>
                        <h1 className="text-2xl font-sans font-semibold text-slate-800 tracking-tight">Checkout Seguro</h1>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex flex-col items-end">
                            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-widest">Autenticado</span>
                            <span className="text-sm font-semibold text-slate-700">
                                {user?.user_metadata?.full_name || (user?.email?.toLowerCase().endsWith('@oticatresmarias.com.br') ? "WhatsApp Conectado" : user?.email)}
                            </span>
                        </div>
                        <Button variant="outline" size="sm" onClick={async () => {
                            await createSupabaseBrowser().auth.signOut();
                            router.push('/catalogo');
                        }} className="border-slate-200 text-slate-500 hover:text-red-500 hover:border-red-100 hover:bg-red-50 rounded-xl">
                            <LogOut className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Sair</span>
                        </Button>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8 lg:py-16 flex flex-col lg:flex-row gap-8 lg:gap-16">
                <div className="flex-1 space-y-12">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                            <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center font-semibold transition-all shadow-sm", step === 1 ? "bg-gold-premium text-white shadow-gold-premium/40" : "bg-white text-slate-400 border border-slate-200")}>1</div>
                            <span className={cn("text-xs font-semibold tracking-widest uppercase", step === 1 ? "text-slate-800" : "text-slate-400")}>Entrega</span>
                        </div>
                        <div className="w-16 h-px bg-slate-200" />
                        <div className="flex items-center gap-3">
                            <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center font-semibold transition-all shadow-sm", step === 2 ? "bg-gold-premium text-white shadow-gold-premium/40" : "bg-white text-slate-400 border border-slate-200")}>2</div>
                            <span className={cn("text-xs font-semibold tracking-widest uppercase", step === 2 ? "text-slate-800" : "text-slate-400")}>Pagamento</span>
                        </div>
                    </div>

                    {step === 1 ? (
                        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                            <section className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-[0_10px_50px_rgba(0,0,0,0.02)] space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gold-premium/10 rounded-xl flex items-center justify-center text-gold-premium">
                                        <MapPin className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl font-sans font-semibold text-slate-800 tracking-tight">Onde entregamos?</h2>
                                </div>

                                {savedAddresses.length > 0 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {savedAddresses.map(addr => (
                                            <div 
                                                key={addr.id}
                                                onClick={() => {
                                                    setSelectedAddressId(addr.id);
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        cep: addr.zip_code || '',
                                                        address: addr.address || '',
                                                        number: addr.number || '',
                                                        complement: addr.complement || '',
                                                        reference: addr.reference || '',
                                                        bairro: addr.neighborhood || '',
                                                        cidade: addr.city || '',
                                                        estado: addr.state || ''
                                                    }));
                                                }}
                                                className={cn(
                                                    "p-5 rounded-3xl border transition-all flex flex-col gap-1 relative group",
                                                    selectedAddressId === addr.id 
                                                        ? "border-gold-premium bg-gold-premium/[0.03] ring-1 ring-gold-premium shadow-lg shadow-gold-premium/5" 
                                                        : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                                                )}
                                            >
                                                <div className={cn("absolute top-5 right-5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all", selectedAddressId === addr.id ? "border-gold-premium bg-gold-premium" : "border-slate-200")}>
                                                    {selectedAddressId === addr.id && <CheckCircle2 className="w-3 h-3 text-white" />}
                                                </div>
                                                <p className="font-semibold text-sm text-slate-800">{addr.label || 'Endereço Salvo'}</p>
                                                <p className="text-xs text-slate-500 leading-relaxed max-w-[85%]">
                                                    {addr.address}, {addr.number} {addr.complement ? `(${addr.complement})` : ''} - {addr.neighborhood}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-semibold uppercase mt-1">{addr.city} - {addr.state}</p>
                                            </div>
                                        ))}
                                        <div 
                                            onClick={() => {
                                                setSelectedAddressId('new');
                                                setFormData(prev => ({...prev, cep: '', address: '', number: '', complement: '', reference: '', bairro: '', cidade: '', estado: ''}));
                                            }}
                                            className={cn(
                                                "p-5 rounded-3xl border-2 border-dashed flex items-center justify-center gap-3 cursor-pointer transition-all group",
                                                selectedAddressId === 'new' ? "border-gold-premium bg-gold-premium/[0.02] text-gold-premium" : "border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600"
                                            )}
                                        >
                                            <Plus className="w-5 h-5" />
                                            <span className="font-semibold text-sm">Enviar para outro local</span>
                                        </div>
                                    </div>
                                )}

                                {(selectedAddressId === 'new' || savedAddresses.length === 0) && (
                                    <div className="space-y-6 pt-6 border-t border-slate-50 animate-in fade-in duration-500">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Nome Recebedor *</Label>
                                                <Input className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:bg-white transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">WhatsApp WhatsApp *</Label>
                                                <Input className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:bg-white transition-all" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                            <div className="space-y-2 md:col-span-3">
                                                <Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Rua / Logradouro *</Label>
                                                <Input className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:bg-white transition-all" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Ex: Av. Sete de Setembro" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Número *</Label>
                                                <Input className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:bg-white transition-all" value={formData.number} onChange={e => setFormData({...formData, number: e.target.value})} placeholder="Ex: 567" />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                    Complemento <span className="text-[9px] font-normal text-slate-400">(Apto, Bloco, Casa)</span>
                                                </Label>
                                                <Input className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:bg-white transition-all" value={formData.complement} onChange={e => setFormData({...formData, complement: e.target.value})} placeholder="Ex: Apto 204" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                    Ponto de Referência <Info className="w-3 h-3" />
                                                </Label>
                                                <Input className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:bg-white transition-all" value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} placeholder="Ex: Perto do Supermercado..." />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="space-y-2"><Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">CEP</Label><Input className="h-12 bg-slate-50 border-slate-200 rounded-xl" value={formData.cep} onChange={e => setFormData({...formData, cep: e.target.value})} /></div>
                                            <div className="space-y-2"><Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Bairro</Label><Input className="h-12 bg-slate-50 border-slate-200 rounded-xl" value={formData.bairro} onChange={e => setFormData({...formData, bairro: e.target.value})} /></div>
                                            <div className="space-y-2"><Label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Cidade *</Label><Input className="h-12 bg-slate-50 border-slate-200 rounded-xl" value={formData.cidade} onChange={e => setFormData({...formData, cidade: e.target.value})} /></div>
                                        </div>
                                    </div>
                                )}
                            </section>

                            <Button onClick={handleSaveAddress} size="lg" className="w-full h-16 text-xl rounded-2xl shadow-xl shadow-gold-premium/30 font-semibold" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : null}
                                Ir para o Pagamento
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                             <div className="bg-white p-6 rounded-3xl border border-slate-100 flex justify-between items-center shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-gold-premium">
                                        <Truck className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-widest mb-0.5">Enviar para</p>
                                        <p className="font-semibold text-slate-800">{formData.name}</p>
                                        <p className="text-xs text-slate-500">{formData.address}, {formData.number} - {formData.cidade}</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="text-gold-premium font-semibold hover:bg-gold-premium/5 rounded-xl">
                                    Mudar
                                </Button>
                            </div>

                            <section className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gold-premium/10 rounded-xl flex items-center justify-center text-gold-premium">
                                        <CreditCard className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl font-sans font-semibold text-slate-800 tracking-tight">Forma de Pagamento</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <button
                                        onClick={() => setPaymentMethod('pix')}
                                        className={cn("p-8 rounded-[2rem] border-2 flex flex-col items-center gap-4 transition-all scale-selector", paymentMethod === 'pix' ? "border-green-500 bg-green-50 text-green-600 shadow-xl shadow-green-500/5" : "border-slate-50 text-slate-300 hover:border-slate-200 hover:bg-slate-50")}
                                    >
                                        <QrCode className="w-10 h-10" />
                                        <div className="text-center">
                                            <p className="font-semibold text-lg">PIX Seguro</p>
                                            <p className="text-[10px] font-semibold uppercase opacity-60">Aprovação em segundos</p>
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => setPaymentMethod('card')}
                                        className={cn("p-8 rounded-[2rem] border-2 flex flex-col items-center gap-4 transition-all scale-selector", paymentMethod === 'card' ? "border-gold-premium bg-gold-premium/5 text-gold-premium shadow-xl shadow-gold-premium/5" : "border-slate-50 text-slate-300 hover:border-slate-200 hover:bg-slate-50")}
                                    >
                                        <CreditCard className="w-10 h-10" />
                                        <div className="text-center">
                                            <p className="font-semibold text-lg">Cartão de Crédito</p>
                                            <p className="text-[10px] font-semibold uppercase opacity-60">Em até 12x</p>
                                        </div>
                                    </button>
                                </div>
                            </section>

                            <Button onClick={handleFinishOrder} size="lg" className="w-full h-20 text-2xl rounded-[2rem] shadow-2xl shadow-gold-premium/30 font-semibold mb-8" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="w-8 h-8 animate-spin mr-3" /> : null}
                                Finalizar Pedido
                            </Button>
                        </div>
                    )}
                </div>

                {/* RESUMO FIXO */}
                <div className="hidden lg:block w-[450px] flex-shrink-0">
                    <div className="sticky top-28 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.06)] space-y-8">
                        <div className="flex items-center justify-between pb-6 border-b border-slate-50">
                            <h3 className="font-sans text-2xl font-semibold text-slate-800">Seu Pedido</h3>
                            <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-semibold">{items.length} itens</div>
                        </div>

                        <div className="space-y-6 max-h-[300px] overflow-y-auto pr-4 custom-scrollbar">
                             {items.map(item => (
                                 <div key={`${item.id}-${item.lens}`} className="flex gap-5 group">
                                     <div className="w-20 h-20 bg-slate-50 rounded-2xl overflow-hidden relative flex-shrink-0 border border-slate-100 group-hover:border-gold-premium transition-colors">
                                          {item.image ? <Image src={item.image} alt={item.name} fill className="object-cover" /> : <ShoppingBag className="w-6 h-6 absolute inset-0 m-auto text-slate-200" />}
                                     </div>
                                     <div className="flex-1 flex flex-col justify-center">
                                         <p className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug mb-1">{item.name}</p>
                                         <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">{item.lens || 'Armação'}</p>
                                         <div className="flex justify-between items-center">
                                             <span className="text-sm font-semibold text-gold-premium">R$ {item.price.toLocaleString('pt-BR')}</span>
                                             <span className="text-[10px] font-semibold text-slate-300">X {item.quantity}</span>
                                         </div>
                                     </div>
                                 </div>
                             ))}
                        </div>

                        <div className="space-y-4 pt-8 border-t border-slate-50">
                            <div className="flex justify-between text-sm text-slate-500"><span className="font-medium">Subtotal</span><span className="font-semibold">R$ {cartTotal.toLocaleString('pt-BR')}</span></div>
                            <div className="flex justify-between text-sm text-green-600 font-semibold"><span>Logística Premium</span><span>Grátis</span></div>
                            {paymentMethod === 'pix' && <div className="flex justify-between text-sm text-green-600 font-semibold"><span>Desconto PIX</span><span>- R$ {(cartTotal * 0.05).toLocaleString('pt-BR')}</span></div>}
                            
                            <div className="pt-8 border-t border-slate-100 flex justify-between items-end">
                                <div>
                                    <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-widest mb-1">Valor Final</p>
                                    <p className="text-5xl font-sans font-semibold text-gold-premium tracking-tighter">
                                        <span className="text-xl mr-1">R$</span>
                                        {(paymentMethod === 'pix' ? cartTotal * 0.95 : cartTotal).toLocaleString('pt-BR')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL DE REDIRECIONAMENTO (Opcional, para feedback) */}
            {isSubmitting && (
                <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center">
                    <div className="bg-white p-12 rounded-[3rem] text-center space-y-6 shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="relative">
                            <div className="w-24 h-24 border-4 border-slate-100 border-t-gold-premium rounded-full animate-spin mx-auto" />
                            <ShoppingBag className="w-8 h-8 text-gold-premium absolute inset-0 m-auto" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-slate-800">Processando Pedido</h3>
                            <p className="text-slate-400 text-sm mt-2">Você será levado ao ambiente seguro do Mercado Pago...</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
