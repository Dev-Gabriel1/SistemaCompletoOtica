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
import ProductForm from '../components/product/ProductForm';
import { toast } from 'sonner';

const categoryLabels = {
    electronics: 'Eletrônicos',
    clothing: 'Vestuário',
    food: 'Alimentos',
    services: 'Serviços',
    other: 'Outros',
};

const statusConfig = {
    active: { label: 'Ativo', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    inactive: { label: 'Inativo', className: 'bg-slate-50 text-slate-600 border-slate-200' },
    out_of_stock: { label: 'Sem Estoque', className: 'bg-amber-50 text-amber-700 border-amber-200' },
};

export default function Products() {
    const [search, setSearch] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    const queryClient = useQueryClient();

    const { data: products = [], isLoading } = useQuery({
        queryKey: ['products'],
        queryFn: () => base44.entities.Product.list('-created_date'),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Product.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setFormOpen(false);
            toast.success('Produto criado com sucesso!');
        },
        onError: (err) => {
            toast.error(`Erro ao criar: ${err.message || 'Verifique suas permissões.'}`);
            console.error(err);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Product.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setFormOpen(false);
            setEditingProduct(null);
            toast.success('Produto atualizado com sucesso!');
        },
        onError: (err) => {
            toast.error(`Erro ao atualizar: ${err.message}`);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Product.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setDeleteDialogOpen(false);
            setProductToDelete(null);
            toast.success('Produto excluído com sucesso!');
        },
        onError: (err) => {
            toast.error(`Erro ao excluir: ${err.message}`);
        }
    });

    const handleSave = (data) => {
        if (editingProduct) {
            updateMutation.mutate({ id: editingProduct.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormOpen(true);
    };

    const handleDelete = (product) => {
        setProductToDelete(product);
        setDeleteDialogOpen(true);
    };

    const filteredProducts = products.filter(product =>
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.sku?.toLowerCase().includes(search.toLowerCase()) ||
        product.description?.toLowerCase().includes(search.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="space-y-6" >
                <div className="flex justify-between items-center" >
                    <Skeleton className="h-8 w-32" />
                    <Skeleton className="h-10 w-32" />
                </div>
                < Skeleton className="h-96 rounded-xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6" >
            {/* Header */}
            < div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" >
                <div>
                    <h1 className="text-2xl font-bold text-slate-900" > Produtos </h1>
                    < p className="text-slate-500 mt-1" > {products.length} produtos cadastrados </p>
                </div>
                < Button onClick={() => { setEditingProduct(null); setFormOpen(true); }
                }>
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Produto
                </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-md" >
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                    placeholder="Buscar por nome, SKU ou descrição..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                />
            </div>

            {/* Table */}
            {
                filteredProducts.length === 0 ? (
                    <Card className="border-0 shadow-sm" >
                        <CardContent className="flex flex-col items-center justify-center py-16" >
                            <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4" >
                                <Package className="h-8 w-8 text-slate-400" />
                            </div>
                            < p className="text-slate-500 text-center" >
                                {search ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado ainda'}
                            </p>
                            {
                                !search && (
                                    <Button
                                        className="mt-4"
                                        onClick={() => { setEditingProduct(null); setFormOpen(true); }
                                        }
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Cadastrar primeiro produto
                                    </Button>
                                )
                            }
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-0 shadow-sm overflow-hidden" >
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50" >
                                    <TableHead>Produto </TableHead>
                                    < TableHead className="hidden md:table-cell" > Categoria </TableHead>
                                    < TableHead > Preço </TableHead>
                                    < TableHead className="hidden lg:table-cell" > Estoque </TableHead>
                                    < TableHead > Status </TableHead>
                                    < TableHead className="w-12" > </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {
                                    filteredProducts.map((product) => {
                                        const isLowStock = product.stock <= (product.min_stock || 5);
                                        return (
                                            <TableRow key={product.id} className="hover:bg-slate-50" >
                                                <TableCell>
                                                    <div className="flex items-center gap-3" >
                                                        {
                                                            product.image_url ? (
                                                                <img
                                                                    src={product.image_url}
                                                                    alt={product.name}
                                                                    className="h-10 w-10 rounded-lg object-cover"
                                                                />
                                                            ) : (
                                                                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center" >
                                                                    <Package className="h-5 w-5 text-slate-400" />
                                                                </div>
                                                            )
                                                        }
                                                        <div>
                                                            <p className="font-medium" > {product.name} </p>
                                                            {
                                                                product.sku && (
                                                                    <p className="text-xs text-slate-500" > SKU: {product.sku} </p>
                                                                )
                                                            }
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                < TableCell className="hidden md:table-cell text-slate-500" >
                                                    {categoryLabels[product.category] || product.category}
                                                </TableCell>
                                                < TableCell className="font-medium" >
                                                    R$ {product.price?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                </TableCell>
                                                < TableCell className="hidden lg:table-cell" >
                                                    <div className="flex items-center gap-2" >
                                                        <span className={isLowStock ? 'text-amber-600 font-medium' : 'text-slate-500'}>
                                                            {product.stock || 0}
                                                        </span>
                                                        {
                                                            isLowStock && (
                                                                <AlertTriangle className="h-4 w-4 text-amber-500" />
                                                            )
                                                        }
                                                    </div>
                                                </TableCell>
                                                < TableCell >
                                                    <Badge
                                                        variant="outline"
                                                        className={statusConfig[product.status]?.className}
                                                    >
                                                        {statusConfig[product.status]?.label || product.status}
                                                    </Badge>
                                                </TableCell>
                                                < TableCell >
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild >
                                                            <Button variant="ghost" size="icon" >
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        < DropdownMenuContent align="end" >
                                                            <DropdownMenuItem onClick={() => handleEdit(product)}>
                                                                <Pencil className="h-4 w-4 mr-2" />
                                                                Editar
                                                            </DropdownMenuItem>
                                                            < DropdownMenuItem
                                                                onClick={() => handleDelete(product)}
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
            <ProductForm
                open={formOpen}
                onOpenChange={setFormOpen}
                product={editingProduct}
                onSave={handleSave}
                saving={createMutation.isPending || updateMutation.isPending}
            />

            {/* Delete Dialog */}
            < AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir produto ? </AlertDialogTitle>
                        <AlertDialogDescription>
                            Tem certeza que deseja excluir o produto "{productToDelete?.name}" ?
                            Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    < AlertDialogFooter >
                        <AlertDialogCancel>Cancelar </AlertDialogCancel>
                        < AlertDialogAction
                            onClick={() => deleteMutation.mutate(productToDelete.id)}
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