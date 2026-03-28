import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Eye, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import LensForm from '../components/lenses/LensForm';
import { toast } from 'sonner';

const typeLabels = {
    simples: 'Simples',
    multifocal: 'Multifocal',
    progressiva: 'Progressiva',
    orto_k: 'Orto-K',
};

export default function Lenses() {
    const [search, setSearch] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editingLens, setEditingLens] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [lensToDelete, setLensToDelete] = useState(null);

    const queryClient = useQueryClient();

    const { data: lenses = [], isLoading } = useQuery({
        queryKey: ['lenses'],
        queryFn: () => base44.entities.Lens.list('-created_date'),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Lens.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lenses'] });
            setFormOpen(false);
            toast.success('Lente criada com sucesso!');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Lens.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lenses'] });
            setFormOpen(false);
            setEditingLens(null);
            toast.success('Lente atualizada com sucesso!');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Lens.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lenses'] });
            setDeleteDialogOpen(false);
            setLensToDelete(null);
            toast.success('Lente excluída com sucesso!');
        },
    });

    const handleSave = (data) => {
        if (editingLens) {
            updateMutation.mutate({ id: editingLens.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (lens) => {
        setEditingLens(lens);
        setFormOpen(true);
    };

    const handleDelete = (lens) => {
        setLensToDelete(lens);
        setDeleteDialogOpen(true);
    };

    const filteredLenses = lenses.filter(lens =>
        lens.name?.toLowerCase().includes(search.toLowerCase()) ||
        lens.material?.toLowerCase().includes(search.toLowerCase()) ||
        lens.sku?.toLowerCase().includes(search.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className= "space-y-6" >
            <div className="flex justify-between items-center" >
                <Skeleton className="h-8 w-32" />
                    <Skeleton className="h-10 w-32" />
                        </div>
                        < Skeleton className = "h-96 rounded-xl" />
                            </div>
    );
    }

    const lowStockLenses = lenses.filter(l => l.stock <= (l.min_stock || 5)).length;

    return (
        <div className= "space-y-6" >
        {/* Header */ }
        < div className = "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" >
            <div>
            <h1 className="text-2xl font-bold text-slate-900" > Lentes </h1>
                < p className = "text-slate-500 mt-1" > { lenses.length } lentes cadastradas { lowStockLenses > 0 && `• ${lowStockLenses} com estoque baixo` } </p>
                    </div>
                    < Button onClick = {() => { setEditingLens(null); setFormOpen(true); }
}>
    <Plus className="h-4 w-4 mr-2" />
        Nova Lente
            </Button>
            </div>

{/* Search */ }
<div className="relative max-w-md" >
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Buscar por nome, material ou SKU..."
value = { search }
onChange = {(e) => setSearch(e.target.value)}
className = "pl-10"
    />
    </div>

{/* Table */ }
{
    filteredLenses.length === 0 ? (
        <Card className= "border-0 shadow-sm" >
        <CardContent className="flex flex-col items-center justify-center py-16" >
            <p className="text-slate-500" >
                { search? 'Nenhuma lente encontrada': 'Nenhuma lente cadastrada ainda' }
                </p>
                </CardContent>
                </Card>
      ) : (
        <Card className= "border-0 shadow-sm overflow-hidden" >
        <Table>
        <TableHeader>
        <TableRow className="bg-slate-50" >
            <TableHead>Nome </TableHead>
            < TableHead className = "hidden md:table-cell" > Tipo </TableHead>
                < TableHead className = "hidden lg:table-cell" > Material </TableHead>
                    < TableHead > Preço </TableHead>
                    < TableHead > Estoque </TableHead>
                    < TableHead className = "w-12" > </TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
    {
        filteredLenses.map((lens) => {
            const isLowStock = lens.stock <= (lens.min_stock || 5);
            return (
                <TableRow key= { lens.id } className = "hover:bg-slate-50" >
                    <TableCell>
                    <div>
                    <p className="font-medium" > { lens.name } </p>
            { lens.sku && <p className="text-xs text-slate-400" > SKU: { lens.sku } </p> }
            </div>
                </TableCell>
                < TableCell className = "hidden md:table-cell" >
                    <Badge variant="outline" > { typeLabels[lens.type]} </Badge>
                        </TableCell>
                        < TableCell className = "hidden lg:table-cell text-slate-600" >
                            { lens.material }
                            </TableCell>
                            < TableCell className = "font-semibold" >
                                R$ { lens.base_price?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }
            </TableCell>
                < TableCell >
                <div className="flex items-center gap-2" >
                    <span className={ isLowStock ? 'text-amber-600 font-medium' : 'text-slate-700' }>
                        { lens.stock || 0 }
                        </span>
            {
                isLowStock && (
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                        )
    }
    </div>
        </TableCell>
        < TableCell >
        <DropdownMenu>
        <DropdownMenuTrigger asChild >
        <Button variant="ghost" size = "icon" >
            <MoreHorizontal className="h-4 w-4" />
                </Button>
                </DropdownMenuTrigger>
                < DropdownMenuContent align = "end" >
                    <DropdownMenuItem onClick={ () => handleEdit(lens) }>
                        <Pencil className="h-4 w-4 mr-2" />
                            Editar
                            </DropdownMenuItem>
                            < DropdownMenuItem
    onClick = {() => handleDelete(lens)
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
                );
              })}
</TableBody>
    </Table>
    </Card>
      )}

{/* Form Sheet */ }
<LensForm
        open={ formOpen }
onOpenChange = { setFormOpen }
lens = { editingLens }
onSave = { handleSave }
saving = { createMutation.isPending || updateMutation.isPending }
    />

    {/* Delete Dialog */ }
    < AlertDialog open = { deleteDialogOpen } onOpenChange = { setDeleteDialogOpen } >
        <AlertDialogContent>
        <AlertDialogHeader>
        <AlertDialogTitle>Excluir lente ? </AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a lente "{lensToDelete?.name}" ?
    Esta ação não pode ser desfeita.
            </AlertDialogDescription>
        </AlertDialogHeader>
        < AlertDialogFooter >
        <AlertDialogCancel>Cancelar </AlertDialogCancel>
        < AlertDialogAction
onClick = {() => deleteMutation.mutate(lensToDelete.id)}
className = "bg-red-600 hover:bg-red-700"
    >
    Excluir
    </AlertDialogAction>
    </AlertDialogFooter>
    </AlertDialogContent>
    </AlertDialog>
    </div>
  );
}