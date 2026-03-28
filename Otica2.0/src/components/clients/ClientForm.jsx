import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Loader2, Save, X } from 'lucide-react';

const STATES = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
    'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export default function ClientForm({ open, onOpenChange, client, onSave, saving }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        whatsapp: '',
        cpf: '',
        address: '',
        city: '',
        state: '',
        prescription_od: '',
        prescription_oe: '',
        prescription_date: '',
        return_reminder: '6_meses',
        conveniado: false,
        convention_name: '',
        status: 'ativo',
        notes: ''
    });

    const [showSecondaryPhone, setShowSecondaryPhone] = useState(false);

    useEffect(() => {
        if (client) {
            setFormData({
                name: client.name || '',
                email: client.email || '',
                phone: client.phone || '',
                whatsapp: client.whatsapp || '',
                cpf: client.cpf || '',
                address: client.address || '',
                city: client.city || '',
                state: client.state || '',
                prescription_od: client.prescription_od || '',
                prescription_oe: client.prescription_oe || '',
                prescription_date: client.prescription_date || '',
                return_reminder: client.return_reminder || '6_meses',
                conveniado: client.conveniado || false,
                convention_name: client.convention_name || '',
                status: client.status || 'active',
                notes: client.notes || ''
            });
        } else {
            setFormData({
                name: '',
                email: '',
                phone: '',
                whatsapp: '',
                cpf: '',
                address: '',
                city: '',
                state: '',
                prescription_od: '',
                prescription_oe: '',
                prescription_date: '',
                return_reminder: '6_meses',
                conveniado: false,
                convention_name: '',
                status: 'active',
                notes: ''
            });
        }
        
        if (client?.phone) {
            setShowSecondaryPhone(true);
        } else {
            setShowSecondaryPhone(false);
        }
    }, [client, open]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = { ...formData };
        
        // Tratar dados vazios
        delete payload.conveniado;
        delete payload.convention_name;
        if (payload.prescription_date === "") {
            payload.prescription_date = null;
        }

        onSave(payload);
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{client ? 'Editar Cliente' : 'Novo Cliente'}</SheetTitle>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nome *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Nome completo"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="email@exemplo.com"
                                required
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="whatsapp">WhatsApp / Celular (Principal)</Label>
                                <Input
                                    id="whatsapp"
                                    value={formData.whatsapp}
                                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                                    placeholder="(00) 99000-0000"
                                    required
                                />
                            </div>

                            {!showSecondaryPhone ? (
                                <Button 
                                    type="button" 
                                    variant="link" 
                                    className="p-0 h-auto text-xs text-blue-600"
                                    onClick={() => setShowSecondaryPhone(true)}
                                >
                                    + Adicionar outro telefone (Opcional)
                                </Button>
                            ) : (
                                <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                    <Label htmlFor="phone">Telefone Secundário</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="phone"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="(00) 00000-0000"
                                        />
                                        <Button 
                                            type="button" 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={() => {
                                                setShowSecondaryPhone(false);
                                                setFormData({ ...formData, phone: '' });
                                            }}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cpf">CPF</Label>
                            <Input
                                id="cpf"
                                value={formData.cpf}
                                onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                                placeholder="000.000.000-00"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Endereço</Label>
                            <Input
                                id="address"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="Rua, número, bairro"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">Cidade</Label>
                                <Input
                                    id="city"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    placeholder="Cidade"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state">Estado</Label>
                                <Select
                                    value={formData.state}
                                    onValueChange={(value) => setFormData({ ...formData, state: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="UF" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {STATES.map(state => (
                                            <SelectItem key={state} value={state}>{state}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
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
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-4 pt-4 border-t">
                            <h3 className="font-semibold text-slate-900">Prescrição</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="prescription_od">Prescrição OD</Label>
                                    <Input
                                        id="prescription_od"
                                        value={formData.prescription_od || ''}
                                        onChange={(e) => setFormData({ ...formData, prescription_od: e.target.value })}
                                        placeholder="Ex: -1.00 -0.50 x180"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="prescription_oe">Prescrição OE</Label>
                                    <Input
                                        id="prescription_oe"
                                        value={formData.prescription_oe || ''}
                                        onChange={(e) => setFormData({ ...formData, prescription_oe: e.target.value })}
                                        placeholder="Ex: -1.00 -0.50 x180"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="prescription_date">Data da Receita</Label>
                                <Input
                                    id="prescription_date"
                                    type="date"
                                    value={formData.prescription_date || ''}
                                    onChange={(e) => setFormData({ ...formData, prescription_date: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="return_reminder">Aviso de Retorno</Label>
                                <Select
                                    value={formData.return_reminder || '6_meses'}
                                    onValueChange={(value) => setFormData({ ...formData, return_reminder: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="nunca">Nunca</SelectItem>
                                        <SelectItem value="3_meses">A cada 3 meses</SelectItem>
                                        <SelectItem value="6_meses">A cada 6 meses</SelectItem>
                                        <SelectItem value="1_ano">A cada 1 ano</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <Checkbox
                                        checked={formData.conveniado || false}
                                        onCheckedChange={(checked) => setFormData({ ...formData, conveniado: checked })}
                                    />
                                    É cliente conveniado?
                                </Label>
                            </div>

                            {formData.conveniado && (
                                <div className="space-y-2">
                                    <Label htmlFor="convention_name">Nome da Convenção</Label>
                                    <Input
                                        id="convention_name"
                                        value={formData.convention_name || ''}
                                        onChange={(e) => setFormData({ ...formData, convention_name: e.target.value })}
                                        placeholder="Ex: UNIMED, BRADESCO, etc"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Observações</Label>
                            <Textarea
                                id="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Observações sobre o cliente..."
                                rows={3}
                            />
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