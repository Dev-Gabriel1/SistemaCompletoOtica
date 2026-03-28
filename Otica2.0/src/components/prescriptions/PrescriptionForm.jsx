import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Loader2, Save, X, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function PrescriptionForm({ open, onOpenChange, prescription, clientName, onSave, saving }) {
    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors }
    } = useForm({
        defaultValues: {
            client_name: '',
            prescription_date: new Date().toISOString().split('T')[0],
            od_sphere: '',
            od_cylinder: '',
            od_axis: '',
            oe_sphere: '',
            oe_cylinder: '',
            oe_axis: '',
            addition: '',
            pd_total: '',
            pd_left: '',
            pd_right: '',
            observations: '',
        }
    });

    // Reset form when opening or changing prescription
    useEffect(() => {
        if (open) {
            if (prescription) {
                reset({
                    client_name: prescription.client_name || clientName || '',
                    prescription_date: prescription.prescription_date || new Date().toISOString().split('T')[0],
                    od_sphere: prescription.od_sphere?.toString() || '',
                    od_cylinder: prescription.od_cylinder?.toString() || '',
                    od_axis: prescription.od_axis?.toString() || '',
                    oe_sphere: prescription.oe_sphere?.toString() || '',
                    oe_cylinder: prescription.oe_cylinder?.toString() || '',
                    oe_axis: prescription.oe_axis?.toString() || '',
                    addition: prescription.addition?.toString() || '',
                    pd_total: prescription.pd_total?.toString() || '',
                    pd_left: prescription.pd_left?.toString() || '',
                    pd_right: prescription.pd_right?.toString() || '',
                    observations: prescription.observations || '',
                });
            } else {
                reset({
                    client_name: clientName || '',
                    prescription_date: new Date().toISOString().split('T')[0],
                    od_sphere: '',
                    od_cylinder: '',
                    od_axis: '',
                    oe_sphere: '',
                    oe_cylinder: '',
                    oe_axis: '',
                    addition: '',
                    pd_total: '',
                    pd_left: '',
                    pd_right: '',
                    observations: '',
                });
            }
        }
    }, [prescription, open, clientName, reset]);

    const odCylinder = watch('od_cylinder');
    const oeCylinder = watch('oe_cylinder');

    const showODAxis = parseFloat(odCylinder) !== 0 && odCylinder !== '';
    const showOEAxis = parseFloat(oeCylinder) !== 0 && oeCylinder !== '';

    const onSubmit = (data) => {
        onSave({
            ...data,
            od_sphere: parseFloat(data.od_sphere),
            od_cylinder: parseFloat(data.od_cylinder),
            od_axis: data.od_axis ? parseFloat(data.od_axis) : null,
            oe_sphere: parseFloat(data.oe_sphere),
            oe_cylinder: parseFloat(data.oe_cylinder),
            oe_axis: data.oe_axis ? parseFloat(data.oe_axis) : null,
            addition: parseFloat(data.addition),
            pd_total: data.pd_total ? parseFloat(data.pd_total) : null,
            pd_left: data.pd_left ? parseFloat(data.pd_left) : null,
            pd_right: data.pd_right ? parseFloat(data.pd_right) : null,
        });
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{prescription ? 'Editar Prescrição' : 'Nova Prescrição'}</SheetTitle>
                    <p className="text-sm text-slate-500 mt-1">{clientName || watch('client_name')}</p>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-6">
                    {Object.keys(errors).length > 0 && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                Corrija os erros para continuar
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="prescription_date">Data da Receita *</Label>
                            <Input
                                id="prescription_date"
                                type="date"
                                {...register("prescription_date", { required: "Data obrigatória" })}
                            />
                            {errors.prescription_date && (
                                <p className="text-xs text-red-600">{errors.prescription_date.message}</p>
                            )}
                        </div>

                        {/* OD Section */}
                        <div className="space-y-3 pt-4 border-t">
                            <h3 className="font-semibold text-slate-900">Olho Direito (OD)</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="od_sphere">Esférico *</Label>
                                    <Input
                                        id="od_sphere"
                                        type="number"
                                        step="0.25"
                                        placeholder="-1.00"
                                        {...register("od_sphere", { required: "Esférico OD obrigatório" })}
                                    />
                                    {errors.od_sphere && (
                                        <p className="text-xs text-red-600">{errors.od_sphere.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="od_cylinder">Cilíndrico *</Label>
                                    <Input
                                        id="od_cylinder"
                                        type="number"
                                        step="0.25"
                                        placeholder="0.00"
                                        {...register("od_cylinder", { required: "Cilíndrico OD obrigatório" })}
                                    />
                                    {errors.od_cylinder && (
                                        <p className="text-xs text-red-600">{errors.od_cylinder.message}</p>
                                    )}
                                </div>
                            </div>

                            {showODAxis && (
                                <div className="space-y-2">
                                    <Label htmlFor="od_axis">Eixo (0-180) *</Label>
                                    <Input
                                        id="od_axis"
                                        type="number"
                                        step="1"
                                        min="0"
                                        max="180"
                                        placeholder="180"
                                        {...register("od_axis", {
                                            required: "Eixo obrigatório",
                                            min: { value: 0, message: "Mínimo 0" },
                                            max: { value: 180, message: "Máximo 180" }
                                        })}
                                    />
                                    {errors.od_axis && (
                                        <p className="text-xs text-red-600">{errors.od_axis.message}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* OE Section */}
                        <div className="space-y-3 pt-4 border-t">
                            <h3 className="font-semibold text-slate-900">Olho Esquerdo (OE)</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="oe_sphere">Esférico *</Label>
                                    <Input
                                        id="oe_sphere"
                                        type="number"
                                        step="0.25"
                                        placeholder="-1.00"
                                        {...register("oe_sphere", { required: "Esférico OE obrigatório" })}
                                    />
                                    {errors.oe_sphere && (
                                        <p className="text-xs text-red-600">{errors.oe_sphere.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="oe_cylinder">Cilíndrico *</Label>
                                    <Input
                                        id="oe_cylinder"
                                        type="number"
                                        step="0.25"
                                        placeholder="0.00"
                                        {...register("oe_cylinder", { required: "Cilíndrico OE obrigatório" })}
                                    />
                                    {errors.oe_cylinder && (
                                        <p className="text-xs text-red-600">{errors.oe_cylinder.message}</p>
                                    )}
                                </div>
                            </div>

                            {showOEAxis && (
                                <div className="space-y-2">
                                    <Label htmlFor="oe_axis">Eixo (0-180) *</Label>
                                    <Input
                                        id="oe_axis"
                                        type="number"
                                        step="1"
                                        min="0"
                                        max="180"
                                        placeholder="180"
                                        {...register("oe_axis", {
                                            required: "Eixo obrigatório",
                                            min: { value: 0, message: "Mínimo 0" },
                                            max: { value: 180, message: "Máximo 180" }
                                        })}
                                    />
                                    {errors.oe_axis && (
                                        <p className="text-xs text-red-600">{errors.oe_axis.message}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Adição Section */}
                        <div className="space-y-2 pt-4 border-t">
                            <Label htmlFor="addition">Adição *</Label>
                            <Input
                                id="addition"
                                type="number"
                                step="0.25"
                                min="0"
                                placeholder="0.00"
                                {...register("addition", { required: "Adição obrigatória" })}
                            />
                            {errors.addition && (
                                <p className="text-xs text-red-600">{errors.addition.message}</p>
                            )}
                        </div>

                        {/* DP Section */}
                        <div className="space-y-3 pt-4 border-t">
                            <h3 className="font-semibold text-slate-900">Distância Pupilar (DP) *</h3>

                            <div className="space-y-2">
                                <Label htmlFor="pd_total">DP Total</Label>
                                <Input
                                    id="pd_total"
                                    type="number"
                                    step="0.5"
                                    placeholder="64.0"
                                    {...register("pd_total")}
                                />
                            </div>

                            <p className="text-xs text-slate-500 text-center">ou</p>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="pd_left">DP Esquerdo</Label>
                                    <Input
                                        id="pd_left"
                                        type="number"
                                        step="0.5"
                                        placeholder="32.0"
                                        {...register("pd_left")}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="pd_right">DP Direito</Label>
                                    <Input
                                        id="pd_right"
                                        type="number"
                                        step="0.5"
                                        placeholder="32.0"
                                        {...register("pd_right")}
                                    />
                                </div>
                            </div>
                            {errors.pd && (
                                <p className="text-xs text-red-600">{errors.pd.message}</p>
                            )}
                        </div>

                        {/* Observations */}
                        <div className="space-y-2 pt-4 border-t">
                            <Label htmlFor="observations">Observações</Label>
                            <Textarea
                                id="observations"
                                placeholder="Anotações do oftalmologista..."
                                rows={3}
                                {...register("observations")}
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