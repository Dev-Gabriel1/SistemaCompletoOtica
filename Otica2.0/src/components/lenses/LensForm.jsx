import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Save, X } from 'lucide-react';

const TREATMENTS = ['Antirreflexo', 'Fotossensível', 'Filtro Azul', 'Polarizado', 'Endurecido'];

export default function LensForm({ open, onOpenChange, lens, onSave, saving }) {
    const [formData, setFormData] = useState({
        name: '',
        type: 'simples',
        material: '',
        sku: '',
        available_treatments: [],
        base_price: '',
        cost: '',
        stock: '',
        min_stock: '5',
        supplier: '',
        status: 'active',
        group_name: 'visao_simples',
        sub_technology: '',
        features: '',
        recommendation: '',
    });

    useEffect(() => {
        if (lens) {
            setFormData({
                name: lens.name || '',
                type: lens.type || 'simples',
                material: lens.material || '',
                sku: lens.sku || '',
                available_treatments: lens.available_treatments || [],
                base_price: lens.base_price?.toString() || '',
                cost: lens.cost?.toString() || '',
                stock: lens.stock?.toString() || '',
                min_stock: lens.min_stock?.toString() || '5',
                supplier: lens.supplier || '',
                status: lens.status || 'active',
                group_name: lens.group_name || 'visao_simples',
                sub_technology: lens.sub_technology || '',
                features: Array.isArray(lens.features) ? lens.features.join(', ') : '',
                recommendation: lens.recommendation || '',
            });
        } else {
            setFormData({
                name: '',
                type: 'simples',
                material: '',
                sku: '',
                available_treatments: [],
                base_price: '',
                cost: '',
                stock: '',
                min_stock: '5',
                supplier: '',
                status: 'active',
            });
        }
    }, [lens, open]);

    const handleTreatmentToggle = (treatment) => {
        setFormData(prev => ({
            ...prev,
            available_treatments: prev.available_treatments.includes(treatment)
                ? prev.available_treatments.filter(t => t !== treatment)
                : [...prev.available_treatments, treatment]
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            base_price: parseFloat(formData.base_price) || 0,
            cost: parseFloat(formData.cost) || 0,
            stock: parseInt(formData.stock) || 0,
            min_stock: parseInt(formData.min_stock) || 5,
            features: formData.features.split(',').map(f => f.trim()).filter(f => f !== ''),
        });
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{lens ? 'Editar Lente' : 'Nova Lente'}</SheetTitle>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nome da Lente *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Ex: Lente Multifocal Premium"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="type">Tipo de Lente</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="simples">Simples</SelectItem>
                                        <SelectItem value="multifocal">Multifocal</SelectItem>
                                        <SelectItem value="progressiva">Progressiva</SelectItem>
                                        <SelectItem value="orto_k">Orto-K</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="material">Material</Label>
                                <Input
                                    id="material"
                                    value={formData.material}
                                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                                    placeholder="Ex: Policarbonato"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sku">SKU</Label>
                            <Input
                                id="sku"
                                value={formData.sku}
                                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                placeholder="SKU"
                            />
                        </div>

                        <div className="space-y-3">
                            <Label>Tratamentos Disponíveis</Label>
                            <div className="space-y-2">
                                {TREATMENTS.map(treatment => (
                                    <div key={treatment} className="flex items-center">
                                        <Checkbox
                                            id={treatment}
                                            checked={formData.available_treatments.includes(treatment)}
                                            onCheckedChange={() => handleTreatmentToggle(treatment)}
                                        />
                                        <label htmlFor={treatment} className="ml-2 text-sm cursor-pointer">
                                            {treatment}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="base_price">Preço Base *</Label>
                                <Input
                                    id="base_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.base_price}
                                    onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                                    placeholder="0,00"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cost">Custo</Label>
                                <Input
                                    id="cost"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.cost}
                                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                                    placeholder="0,00"
                                />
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
                            <Label htmlFor="supplier">Fornecedor</Label>
                            <Input
                                id="supplier"
                                value={formData.supplier}
                                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                                placeholder="Fornecedor"
                            />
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
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <div className="text-xs font-bold text-gold-premium tracking-widest uppercase mb-4">Marketing & Exibição no Site</div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Grupo (Site)</Label>
                                    <Select value={formData.group_name} onValueChange={v => setFormData({...formData, group_name: v})}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="visao_simples">Visão Simples</SelectItem>
                                            <SelectItem value="multifocal">Multifocal</SelectItem>
                                            <SelectItem value="tratamento">Tratamento</SelectItem>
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
                                    placeholder="Ex: Foco preciso, Antirreflexo"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Recomendação</Label>
                                <Textarea 
                                    className="min-h-[80px]"
                                    value={formData.recommendation} 
                                    onChange={e => setFormData({...formData, recommendation: e.target.value})}
                                    placeholder="Recomendado para..."
                                />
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