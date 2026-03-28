import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import PrescriptionForm from '../components/prescriptions/PrescriptionForm';
import { toast } from 'sonner';

export default function Prescriptions() {
    const [search, setSearch] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editingPrescription, setEditingPrescription] = useState(null);

    const queryClient = useQueryClient();

    const { data: prescriptions = [], isLoading } = useQuery({
        queryKey: ['prescriptions'],
        queryFn: () => base44.entities.Prescription.list('-prescription_date'),
    });

    const { data: clients = [] } = useQuery({
        queryKey: ['clients'],
        queryFn: () => base44.entities.Client.list(),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Prescription.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['prescriptions'] });
            setFormOpen(false);
            toast.success('Prescrição salva com sucesso!');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Prescription.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['prescriptions'] });
            setFormOpen(false);
            setEditingPrescription(null);
            toast.success('Prescrição atualizada com sucesso!');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Prescription.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['prescriptions'] });
            toast.success('Prescrição excluída com sucesso!');
        },
    });

    const handleSave = (data) => {
        if (editingPrescription) {
            updateMutation.mutate({ id: editingPrescription.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (prescription) => {
        setEditingPrescription(prescription);
        setFormOpen(true);
    };

    const filteredPrescriptions = prescriptions.filter(pres =>
        pres.client_name?.toLowerCase().includes(search.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className= "space-y-6" >
            <Skeleton className="h-8 w-32" />
                <Skeleton className="h-96 rounded-xl" />
                    </div>
    );
    }

    const formatRx = (sphere, cylinder, axis) => {
        if (sphere === undefined || sphere === null) return '-';
        let rx = `${Number(sphere).toFixed(2)}`;
        if (cylinder !== undefined && cylinder !== null && cylinder !== 0) {
            rx += ` ${cylinder > 0 ? '+' : ''}${Number(cylinder).toFixed(2)} x${axis || '-'}`;
        }
        return rx;
    };

    return (
        <div className= "space-y-6" >
        {/* Header */ }
        < div className = "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" >
            <div>
            <h1 className="text-2xl font-bold text-slate-900" > Prescrições </h1>
                < p className = "text-slate-500 mt-1" > { prescriptions.length } prescrições registradas </p>
                    </div>
                    < Button onClick = {() => { setEditingPrescription(null); setFormOpen(true); }
}>
    <Plus className="h-4 w-4 mr-2" />
        Nova Prescrição
            </Button>
            </div>

{/* Search */ }
<div className="relative max-w-md" >
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Buscar por cliente..."
value = { search }
onChange = {(e) => setSearch(e.target.value)}
className = "pl-10"
    />
    </div>

{/* Table */ }
{
    filteredPrescriptions.length === 0 ? (
        <Card className= "border-0 shadow-sm" >
        <CardContent className="flex flex-col items-center justify-center py-16" >
            <p className="text-slate-500" > Nenhuma prescrição encontrada </p>
                </CardContent>
                </Card>
      ) : (
        <Card className= "border-0 shadow-sm overflow-hidden" >
        <Table>
        <TableHeader>
        <TableRow className="bg-slate-50" >
            <TableHead>Cliente </TableHead>
            < TableHead className = "hidden md:table-cell" > Data </TableHead>
                < TableHead > OD </TableHead>
                < TableHead > OE </TableHead>
                < TableHead className = "hidden lg:table-cell" > Adição </TableHead>
                    < TableHead className = "w-12" > </TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
    {
        filteredPrescriptions.map((pres) => (
            <TableRow key= { pres.id } className = "hover:bg-slate-50" >
            <TableCell className="font-medium" > { pres.client_name } </TableCell>
        < TableCell className = "hidden md:table-cell text-sm" >
        { format(new Date(pres.prescription_date), "dd/MM", { locale: ptBR })
    }
    </TableCell>
        < TableCell className = "text-sm font-mono" >
            { formatRx(pres.od_sphere, pres.od_cylinder, pres.od_axis) }
            </TableCell>
            < TableCell className = "text-sm font-mono" >
                { formatRx(pres.oe_sphere, pres.oe_cylinder, pres.oe_axis) }
                </TableCell>
                < TableCell className = "hidden lg:table-cell text-sm" >
                    { pres.addition?.toFixed(2) || '-' }
                    </TableCell>
                    < TableCell >
                    <DropdownMenu>
                    <DropdownMenuTrigger asChild >
                    <Button variant="ghost" size = "icon" >
                        <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            </DropdownMenuTrigger>
                            < DropdownMenuContent align = "end" >
                                <DropdownMenuItem onClick={ () => handleEdit(pres) }>
                                    <Pencil className="h-4 w-4 mr-2" />
                                        Editar
                                        </DropdownMenuItem>
                                        < DropdownMenuItem
    onClick = {() => deleteMutation.mutate(pres.id)
}
className = "text-red-600"
    >
    <Trash2 className="h-4 w-4 mr-2" />
        Excluir
        </DropdownMenuItem>
        </DropdownMenuContent>
        </DropdownMenu>
        </TableCell>
        </TableRow>
              ))}
</TableBody>
    </Table>
    </Card>
      )}

{/* Form */ }
<PrescriptionForm
        open={ formOpen }
onOpenChange = { setFormOpen }
prescription = { editingPrescription }
clientName = { editingPrescription?.client_name }
onSave = { handleSave }
saving = { createMutation.isPending || updateMutation.isPending }
    />
    </div>
  );
}