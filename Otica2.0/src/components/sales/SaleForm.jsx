import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save, X, Plus, Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from 'lucide-react';

export default function SaleForm({ open, onOpenChange, clients, products, frames, lenses, onSave, saving }) {
    const [formData, setFormData] = useState({
        client_id: '',
        client_name: '',
        items: [],
        subtotal: 0,
        discount: 0,
        total: 0,
        payment_method: 'pix',
        status: 'completed',
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!open) {
            setFormData({
                client_id: '',
                client_name: '',
                items: [],
                subtotal: 0,
                discount: 0,
                total: 0,
                payment_method: 'pix',
                status: 'completed',
            });
            setErrors({});
        }
    }, [open]);

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { item_id: '', item_type: 'product', item_name: '', quantity: 1, unit_price: 0, cost: 0, total: 0 }],
        });
    };

    const removeItem = (index) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        updateTotal(newItems, formData.discount);
        setFormData({ ...formData, items: newItems });
    };

    const updateItem = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index] = { ...newItems[index], [field]: value };

        if (field === 'item_id' || field === 'item_type') {
            const type = field === 'item_type' ? value : newItems[index].item_type;
            const id = field === 'item_id' ? value : newItems[index].item_id;

            let item;
            if (type === 'product') item = products.find(p => p.id === id);
            else if (type === 'frame') item = frames.find(f => f.id === id);
            else if (type === 'lens') item = lenses.find(l => l.id === id);

            if (item) {
                newItems[index].item_id = item.id;
                newItems[index].item_type = type;
                newItems[index].item_name = item.name || item.brand + ' ' + item.model;
                newItems[index].unit_price = item.price;
                newItems[index].cost = item.cost || 0;
                newItems[index].total = item.price * newItems[index].quantity;
            }
        } else if (field === 'quantity') {
            newItems[index].total = newItems[index].unit_price * (parseFloat(value) || 0);
        } else if (field === 'unit_price') {
            newItems[index].total = (parseFloat(value) || 0) * newItems[index].quantity;
        }

        updateTotal(newItems, formData.discount);
        setFormData({ ...formData, items: newItems });
    };

    const updateTotal = (items, discount) => {
        const subtotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
        const finalTotal = Math.max(0, subtotal - (parseFloat(discount) || 0));
        setFormData(prev => ({
            ...prev,
            subtotal,
            discount: parseFloat(discount) || 0,
            total: finalTotal,
        }));
    };

    const handleDiscountChange = (value) => {
        updateTotal(formData.items, value);
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.client_id) newErrors.client = 'Selecione um cliente';
        if (formData.items.length === 0) newErrors.items = 'Adicione pelo menos um item';
        if (formData.total <= 0) newErrors.total = 'Total deve ser maior que 0';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        
        const selectedClientManual = clients.find(c => c.id === formData.client_id);

        onSave({
            ...formData,
            customer_name: formData.client_name,
            customer_whatsapp: selectedClientManual?.whatsapp || '',
            customer_email: selectedClientManual?.email || null,
            shipping_address_json: JSON.stringify({
                address: selectedClientManual?.address || '',
                city: selectedClientManual?.city || '',
                state: selectedClientManual?.state || ''
            }),
            subtotal_cents: Math.round((formData.subtotal || 0) * 100),
            total_cents: Math.round((formData.total || 0) * 100),
            shipping_cents: 0,
            payment_status: formData.status === 'completed' ? 'approved' : 'pending'
        });
    };

    const selectedClient = clients.find(c => c.id === formData.client_id);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Nova Venda</SheetTitle>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-6">
                    {Object.keys(errors).length > 0 && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                {errors.client || errors.items || errors.total}
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Cliente */}
                    <div className="space-y-2">
                        <Label htmlFor="client">Cliente *</Label>
                        <Select value={formData.client_id} onValueChange={(value) => {
                            const client = clients.find(c => c.id === value);
                            setFormData({
                                ...formData,
                                client_id: value,
                                client_name: client?.name || '',
                            });
                        }}>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione um cliente" />
                            </SelectTrigger>
                            <SelectContent>
                                {clients.map(client => (
                                    <SelectItem key={client.id} value={client.id}>
                                        {client.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.client && <p className="text-xs text-red-600">{errors.client}</p>}
                    </div>

                    {/* Itens */}
                    <div className="space-y-3 pt-4 border-t">
                        <div className="flex justify-between items-center">
                            <h3 className="font-semibold text-slate-900">Itens</h3>
                            <Button type="button" size="sm" onClick={addItem}>
                                <Plus className="h-4 w-4 mr-1" />
                                Adicionar
                            </Button>
                        </div>

                        {formData.items.length === 0 ? (
                            <p className="text-sm text-slate-500 text-center py-4">Nenhum item adicionado</p>
                        ) : (
                            <div className="space-y-3">
                                {formData.items.map((item, index) => (
                                    <div key={index} className="flex gap-2 p-3 bg-slate-50 rounded-lg">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex gap-2">
                                                <Select value={item.item_type} onValueChange={(value) => updateItem(index, 'item_type', value)}>
                                                    <SelectTrigger className="h-8 w-24 text-xs">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="product">Produto</SelectItem>
                                                        <SelectItem value="frame">Armação</SelectItem>
                                                        <SelectItem value="lens">Lente</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Select value={item.item_id} onValueChange={(value) => updateItem(index, 'item_id', value)}>
                                                    <SelectTrigger className="h-8 flex-1 text-xs">
                                                        <SelectValue placeholder="Selecione" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {item.item_type === 'product' && products.map(p => (
                                                            <SelectItem key={p.id} value={p.id}>{p.name} - R$ {p.price.toFixed(2)}</SelectItem>
                                                        ))}
                                                        {item.item_type === 'frame' && frames.map(f => (
                                                            <SelectItem key={f.id} value={f.id}>{f.brand} {f.model} - R$ {f.price.toFixed(2)}</SelectItem>
                                                        ))}
                                                        {item.item_type === 'lens' && lenses.map(l => (
                                                            <SelectItem key={l.id} value={l.id}>{l.name} - R$ {l.base_price.toFixed(2)}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="flex gap-2">
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    step="1"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                    placeholder="Qtd"
                                                    className="h-8 w-16 text-xs"
                                                />
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    value={item.unit_price}
                                                    onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                                                    placeholder="Preço"
                                                    className="h-8 w-24 text-xs"
                                                />
                                                <Input
                                                    type="number"
                                                    value={item.total?.toFixed(2) || '0.00'}
                                                    disabled
                                                    className="h-8 w-20 text-xs bg-slate-100"
                                                />
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeItem(index)}
                                            className="h-full"
                                        >
                                            <Trash2 className="h-4 w-4 text-red-600" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {errors.items && <p className="text-xs text-red-600">{errors.items}</p>}
                    </div>

                    {/* Totalizações */}
                    <div className="space-y-3 pt-4 border-t bg-slate-50 p-3 rounded-lg">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Subtotal:</span>
                            <span className="font-medium">R$ {formData.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <Label htmlFor="discount">Desconto:</Label>
                            <Input
                                id="discount"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.discount}
                                onChange={(e) => handleDiscountChange(e.target.value)}
                                placeholder="0.00"
                                className="h-8 w-32 text-xs"
                            />
                        </div>
                        <div className="flex justify-between text-base border-t pt-2">
                            <span className="font-semibold">Total:</span>
                            <span className="font-bold text-lg">R$ {formData.total.toFixed(2)}</span>
                        </div>
                        {errors.total && <p className="text-xs text-red-600">{errors.total}</p>}
                    </div>

                    {/* Pagamento */}
                    <div className="space-y-3 pt-4 border-t">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="payment">Forma de Pagamento</Label>
                                <Select value={formData.payment_method} onValueChange={(value) => setFormData({ ...formData, payment_method: value })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pix">PIX</SelectItem>
                                        <SelectItem value="cash">Dinheiro</SelectItem>
                                        <SelectItem value="credit_card">Cartão Crédito</SelectItem>
                                        <SelectItem value="debit_card">Cartão Débito</SelectItem>
                                        <SelectItem value="transfer">Transferência</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="completed">Concluída</SelectItem>
                                        <SelectItem value="pending">Pendente</SelectItem>
                                        <SelectItem value="cancelled">Cancelada</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <SheetFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
                            <X className="h-4 w-4 mr-2" />
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                            Registrar Venda
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}