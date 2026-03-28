import React, { useState, useEffect } from 'react';
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Loader2, Save, X, Upload, ImageIcon, Plus } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = [
    { value: 'solar', label: 'Óculos de Sol' },
    { value: 'grau', label: 'Armações de Grau' },
    { value: 'lentes', label: 'Lentes' },
    { value: 'estojos', label: 'Estojos e Acessórios' },
    { value: 'other', label: 'Outros' },
];
const MODELOS = [
    { value: 'redondo', label: 'Redondo' },
    { value: 'quadrado', label: 'Quadrado' },
    { value: 'aviador', label: 'Aviador' },
    { value: 'gatinho', label: 'Gatinho' },
    { value: 'retangular', label: 'Retangular' },
    { value: 'esportivo', label: 'Esportivo' },
    { value: 'outros', label: 'Outros' },
];

export default function ProductForm({ open, onOpenChange, product, onSave, saving }) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        sku: '',
        category: 'other',
        model: '',
        price: '',
        cost: '',
        stock: '',
        min_stock: '',
        status: 'active',
        image_url: '', // Mantido para compatibilidade temporária
        images: [], // Novo array de imagens [{url, is_primary}]
        lens_group: 'visao_simples',
        sub_technology: '',
        features: '',
        recommendation: '',
        material: ''
    });

    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name || '',
                description: product.description || '',
                sku: product.sku || '',
                category: product.category || 'other',
                price: product.price ? product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '',
                cost: product.cost ? product.cost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '',
                stock: product.stock?.toString() || '',
                min_stock: product.min_stock?.toString() || '',
                status: product.status || 'active',
                image_url: product.image_url || '',
                images: product.product_media?.map(m => ({ url: m.url, is_primary: m.is_primary })) || (product.image_url ? [{url: product.image_url, is_primary: true}] : []),
                material: product.material || '',
                model: product.frame_shape || '',
                lens_group: product.metadata?.group || 'visao_simples',
                sub_technology: product.metadata?.sub_tech || '',
                features: Array.isArray(product.metadata?.features) ? product.metadata.features.join(', ') : '',
                recommendation: product.metadata?.recommendation || ''
            });
        } else {
            setFormData({
                name: '',
                description: '',
                sku: '',
                category: 'other',
                price: '',
                cost: '',
                stock: '',
                min_stock: '',
                status: 'active',
                image_url: '',
                images: [],
                lens_group: 'visao_simples',
                sub_technology: '',
                features: '',
                recommendation: '',
                material: '',
                model: ''
            });
        }
    }, [product, open]);

    const parseCurrency = (val) => {
        if (!val) return 0;
        if (typeof val === 'number') return val;
        // Pega apenas os números, transforma em float (divide por 100)
        const apenasNumeros = val.replace(/\D/g, '');
        if (!apenasNumeros) return 0;
        return parseInt(apenasNumeros, 10) / 100;
    };

    const handleCurrencyChange = (field, value) => {
        const numbers = value.replace(/\D/g, '');
        if (!numbers) {
            setFormData({ ...formData, [field]: '' });
            return;
        }
        const floatValue = parseInt(numbers, 10) / 100;
        const formatted = floatValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        setFormData({ ...formData, [field]: formatted });
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validar tipo
        if (!file.type.startsWith('image/')) {
            toast.error('Por favor, selecione uma imagem válida.');
            return;
        }

        try {
            setIsUploading(true);
            const publicUrl = await base44.storage.upload(file);
            setFormData(prev => ({ 
                ...prev, 
                images: [...prev.images, { url: publicUrl, is_primary: prev.images.length === 0 }],
                image_url: prev.images.length === 0 ? publicUrl : prev.image_url
            }));
            toast.success('Imagem enviada com sucesso!');
        } catch (error) {
            const errorMsg = error.message || error.error_description || 'Erro desconhecido';
            toast.error(`Falha no Upload: ${errorMsg}`);
            console.error('Detalhes do Erro Supabase:', error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleSetPrimary = (index) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.map((img, i) => ({ ...img, is_primary: i === index })),
            image_url: prev.images[index].url
        }));
        toast.info('Foto de capa atualizada!');
    };

    const handleRemoveImage = (index) => {
        setFormData(prev => {
            const newImages = prev.images.filter((_, i) => i !== index);
            // Se removeu a primária, tenta definir a primeira restante como primária
            if (prev.images[index].is_primary && newImages.length > 0) {
                newImages[0].is_primary = true;
            }
            return {
                ...prev,
                images: newImages,
                image_url: newImages.find(img => img.is_primary)?.url || ''
            };
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            price: parseCurrency(formData.price),
            cost: parseCurrency(formData.cost),
            stock: parseInt(formData.stock) || 0,
            min_stock: parseInt(formData.min_stock) || 5,
            features: formData.features.split(',').map(f => f.trim()).filter(f => f !== ''),
            all_images: formData.images // Novo campo
        });
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{product ? 'Editar Produto' : 'Novo Produto'}</SheetTitle>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nome *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Nome do produto"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Descrição</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Descrição do produto..."
                                rows={3}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="sku">SKU</Label>
                                <Input
                                    id="sku"
                                    value={formData.sku}
                                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                    placeholder="Código SKU"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Categoria</Label>
                                <Select
                                    value={formData.category}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            category: value,
                                            model: value === "grau" ? formData.model : ""
                                        })
                                    }

                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map(cat => (
                                            <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                { (formData.category === "grau" || formData.category === "solar") && (
                                    <div className="space-y-2">
                                        <Label htmlFor="model">Modelo / Formato</Label>
                                        <Select
                                            value={formData.model}
                                            onValueChange={(value) =>
                                                setFormData({ ...formData, model: value })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione o modelo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {MODELOS.map((mod) => (
                                                    <SelectItem key={mod.value} value={mod.value}>
                                                        {mod.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                            </div>
                        </div>

                        {(formData.category === 'grau' || formData.category === 'solar') && (
                            <div className="space-y-2">
                                <Label htmlFor="material">Material da Armação</Label>
                                <Input 
                                    id="material"
                                    value={formData.material}
                                    onChange={(e) => setFormData({...formData, material: e.target.value})}
                                    placeholder="Ex: Acetato, Metal, Titânio..."
                                />
                            </div>
                        )}

                        {formData.category === 'lentes' && (
                            <div className="space-y-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="text-xs font-bold text-gold-premium tracking-widest uppercase mb-4">Detalhes Técnicos da Lente</div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Grupo</Label>
                                        <Select value={formData.lens_group} onValueChange={v => setFormData({...formData, lens_group: v})}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="visao_simples">Visão Simples (Monofocal)</SelectItem>
                                                <SelectItem value="multifocal">Multifocal (Progressiva)</SelectItem>
                                                <SelectItem value="tratamento">Tratamento Premium</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Sub-Tecnologia</Label>
                                        <Input 
                                            value={formData.sub_technology} 
                                            onChange={e => setFormData({...formData, sub_technology: e.target.value})}
                                            placeholder="Ex: Digital, Tradicional"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Destaques (Separados por vírgula)</Label>
                                    <Input 
                                        value={formData.features} 
                                        onChange={e => setFormData({...formData, features: e.target.value})}
                                        placeholder="Ex: Foco preciso, Antirreflexo, Filtro Azul"
                                    />
                                    <p className="text-[10px] text-slate-400">Cada item virá com um ícone de "check" no site.</p>
                                </div>
                                <div className="space-y-2">
                                    <Label>Recomendação</Label>
                                    <Textarea 
                                        value={formData.recommendation} 
                                        onChange={e => setFormData({...formData, recommendation: e.target.value})}
                                        placeholder="Ex: Recomendado para leitura e visão de longe..."
                                        rows={2}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="price">Preço de Venda *</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">R$</span>
                                    <Input
                                        id="price"
                                        type="text"
                                        value={formData.price}
                                        onChange={(e) => handleCurrencyChange('price', e.target.value)}
                                        placeholder="0,00"
                                        className="pl-8"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cost">Custo</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">R$</span>
                                    <Input
                                        id="cost"
                                        type="text"
                                        value={formData.cost}
                                        onChange={(e) => handleCurrencyChange('cost', e.target.value)}
                                        placeholder="0,00"
                                        className="pl-8"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="stock">Estoque</Label>
                                <Input
                                    id="stock"
                                    type="number"
                                    min="0"
                                    value={formData.stock}
                                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                    placeholder="0"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="min_stock">Estoque Mínimo</Label>
                                <Input
                                    id="min_stock"
                                    type="number"
                                    min="0"
                                    value={formData.min_stock}
                                    onChange={(e) => setFormData({ ...formData, min_stock: e.target.value })}
                                    placeholder="5"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) => setFormData({ ...formData, status: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Ativo</SelectItem>
                                    <SelectItem value="inactive">Inativo</SelectItem>
                                    <SelectItem value="out_of_stock">Sem Estoque</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-4">
                            <Label>Galeria de Imagens</Label>
                            
                            {/* Grid de Previews */}
                            <div className="grid grid-cols-2 gap-4">
                                {formData.images.map((img, idx) => (
                                    <div key={idx} className={`relative group aspect-square rounded-2xl overflow-hidden border-2 transition-all ${img.is_primary ? 'border-gold-premium shadow-md shadow-gold-premium/10' : 'border-slate-100'}`}>
                                        <img 
                                            src={img.url} 
                                            alt={`Preview ${idx}`} 
                                            className="w-full h-full object-cover"
                                        />
                                        
                                        {/* Overlay Buttons */}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                            {!img.is_primary && (
                                                <Button 
                                                    type="button" 
                                                    variant="secondary" 
                                                    size="sm" 
                                                    className="h-8 text-[10px] font-bold uppercase"
                                                    onClick={() => handleSetPrimary(idx)}
                                                >
                                                    Usar como Capa
                                                </Button>
                                            )}
                                            <Button 
                                                type="button" 
                                                variant="destructive" 
                                                size="sm" 
                                                className="h-8 text-[10px] font-bold uppercase"
                                                onClick={() => handleRemoveImage(idx)}
                                            >
                                                Remover
                                            </Button>
                                        </div>

                                        {/* Status Badge */}
                                        {img.is_primary && (
                                            <div className="absolute top-2 left-2 bg-gold-premium text-white text-[9px] font-bold px-2 py-1 rounded-full shadow-sm uppercase tracking-tighter">
                                                Capa
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Upload Slot */}
                                <Label 
                                    htmlFor="file-upload" 
                                    className={`flex flex-col items-center justify-center aspect-square border-2 border-dashed rounded-2xl cursor-pointer transition-all hover:bg-gold-premium/5 hover:border-gold-premium/30 ${isUploading ? 'opacity-50 cursor-not-allowed' : 'bg-slate-50 border-slate-200'}`}
                                >
                                    {isUploading ? (
                                        <Loader2 className="w-6 h-6 text-gold-premium animate-spin" />
                                    ) : (
                                        <Plus className="w-6 h-6 text-slate-400 group-hover:text-gold-premium" />
                                    )}
                                    <span className="text-[10px] text-slate-400 mt-2 font-bold uppercase">Adicionar</span>
                                    <input 
                                        id="file-upload" 
                                        type="file" 
                                        className="hidden" 
                                        onChange={handleImageUpload}
                                        disabled={isUploading}
                                        accept="image/*"
                                    />
                                </Label>
                            </div>

                            {/* Link Externo (Keep as fallback) */}
                            <div className="pt-4 border-t border-slate-100">
                                <Label className="text-[10px] text-slate-400 font-bold uppercase mb-2 block">Link de Imagem Adicional (URL)</Label>
                                <div className="relative">
                                    <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input
                                        placeholder="https://..."
                                        className="pl-10 h-9 text-xs"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                const url = e.target.value;
                                                if (url) {
                                                    setFormData(prev => ({ 
                                                        ...prev, 
                                                        images: [...prev.images, { url, is_primary: prev.images.length === 0 }] 
                                                    }));
                                                    e.target.value = '';
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <SheetFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={saving}
                        >
                            <X className="h-4 w-4 mr-2" />
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving ? (
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                                <Save className="h-4 w-4 mr-2" />
                            )}
                            Salvar
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}