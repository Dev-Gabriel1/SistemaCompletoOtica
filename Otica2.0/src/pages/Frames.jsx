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
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Package, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import FrameForm from '../components/frames/FrameForm';
import { toast } from 'sonner';

const typeLabels = {
  com_aro: 'Com Aro',
  sem_aro: 'Sem Aro',
  semi_aro: 'Semi Aro',
};

export default function Frames() {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingFrame, setEditingFrame] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [frameToDelete, setFrameToDelete] = useState(null);
  
  const queryClient = useQueryClient();

  const { data: frames = [], isLoading } = useQuery({
    queryKey: ['frames'],
    queryFn: () => base44.entities.Frame.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Frame.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['frames'] });
      setFormOpen(false);
      toast.success('Armação criada com sucesso!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Frame.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['frames'] });
      setFormOpen(false);
      setEditingFrame(null);
      toast.success('Armação atualizada com sucesso!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Frame.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['frames'] });
      setDeleteDialogOpen(false);
      setFrameToDelete(null);
      toast.success('Armação excluída com sucesso!');
    },
  });

  const handleSave = (data) => {
    if (editingFrame) {
      updateMutation.mutate({ id: editingFrame.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (frame) => {
    setEditingFrame(frame);
    setFormOpen(true);
  };

  const handleDelete = (frame) => {
    setFrameToDelete(frame);
    setDeleteDialogOpen(true);
  };

  const filteredFrames = frames.filter(frame => 
    frame.brand?.toLowerCase().includes(search.toLowerCase()) ||
    frame.model?.toLowerCase().includes(search.toLowerCase()) ||
    frame.color?.toLowerCase().includes(search.toLowerCase()) ||
    frame.sku?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const lowStockFrames = frames.filter(f => f.stock <= (f.min_stock || 5)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Armações</h1>
          <p className="text-slate-500 mt-1">{frames.length} armações cadastradas {lowStockFrames > 0 && `• ${lowStockFrames} com estoque baixo`}</p>
        </div>
        <Button onClick={() => { setEditingFrame(null); setFormOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Armação
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Buscar por marca, modelo, cor ou SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      {filteredFrames.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <Package className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-slate-500 text-center">
              {search ? 'Nenhuma armação encontrada' : 'Nenhuma armação cadastrada ainda'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Marca / Modelo</TableHead>
                <TableHead className="hidden md:table-cell">Cor</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead>Estoque</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFrames.map((frame) => {
                const isLowStock = frame.stock <= (frame.min_stock || 5);
                return (
                  <TableRow key={frame.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div>
                        <p className="font-medium">{frame.brand}</p>
                        <p className="text-sm text-slate-500">{frame.model}</p>
                        {frame.sku && <p className="text-xs text-slate-400">SKU: {frame.sku}</p>}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        {frame.color && (
                          <div 
                            className="h-6 w-6 rounded border border-slate-300" 
                            style={{ backgroundColor: frame.color.toLowerCase().startsWith('#') ? frame.color : 'var(--slate-200)' }}
                            title={frame.color}
                          />
                        )}
                        <span className="text-sm">{frame.color}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{typeLabels[frame.type]}</Badge>
                    </TableCell>
                    <TableCell className="font-semibold">
                      R$ {frame.price?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={isLowStock ? 'text-amber-600 font-medium' : 'text-slate-700'}>
                          {frame.stock || 0}
                        </span>
                        {isLowStock && (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(frame)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(frame)}
                            className="text-red-600"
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

      {/* Form Sheet */}
      <FrameForm
        open={formOpen}
        onOpenChange={setFormOpen}
        frame={editingFrame}
        onSave={handleSave}
        saving={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir armação?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a armação "{frameToDelete?.brand} {frameToDelete?.model}"? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(frameToDelete.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}