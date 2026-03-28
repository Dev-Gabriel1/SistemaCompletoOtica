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
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Users, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import ClientForm from '../components/clients/ClientForm';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Clients() {
    const [search, setSearch] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [clientToDelete, setClientToDelete] = useState(null);

    const queryClient = useQueryClient();

    const { data: clients = [], isLoading } = useQuery({
        queryKey: ['clients'],
        queryFn: () => base44.entities.Client.list('-created_date'),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Client.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            setFormOpen(false);
            toast.success('Cliente criado com sucesso!');
        },
        onError: (err) => {
            toast.error(`Erro ao criar: ${err.message}`);
            console.error(err);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            setFormOpen(false);
            setEditingClient(null);
            toast.success('Cliente atualizado com sucesso!');
        },
        onError: (err) => {
            toast.error(`Erro ao atualizar: ${err.message}`);
            console.error(err);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Client.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            setDeleteDialogOpen(false);
            setClientToDelete(null);
            toast.success('Cliente excluído com sucesso!');
        },
        onError: (err) => {
            toast.error(`Erro ao excluir: ${err.message}`);
            console.error(err);
        }
    });

    const handleSave = (data) => {
        if (editingClient) {
            updateMutation.mutate({ id: editingClient.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (client) => {
        setEditingClient(client);
        setFormOpen(true);
    };

    const handleDelete = (client) => {
        setClientToDelete(client);
        setDeleteDialogOpen(true);
    };

    const filteredClients = clients.filter(client =>
        client.name?.toLowerCase().includes(search.toLowerCase()) ||
        client.email?.toLowerCase().includes(search.toLowerCase()) ||
        client.phone?.includes(search)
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

    return (
        <div className= "space-y-6" >
        {/* Header */ }
        < div className = "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" >
            <div>
            <h1 className="text-2xl font-bold text-slate-900" > Clientes </h1>
                < p className = "text-slate-500 mt-1" > { clients.length } clientes cadastrados </p>
                    </div>
                    < Button onClick = {() => { setEditingClient(null); setFormOpen(true); }
}>
    <Plus className="h-4 w-4 mr-2" />
        Novo Cliente
            </Button>
            </div>

{/* Search */ }
<div className="relative max-w-md" >
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Buscar por nome, email ou telefone..."
value = { search }
onChange = {(e) => setSearch(e.target.value)}
className = "pl-10"
    />
    </div>

{/* Table */ }
{
    filteredClients.length === 0 ? (
        <Card className= "border-0 shadow-sm" >
        <CardContent className="flex flex-col items-center justify-center py-16" >
            <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4" >
                <Users className="h-8 w-8 text-slate-400" />
                    </div>
                    < p className = "text-slate-500 text-center" >
                        { search? 'Nenhum cliente encontrado': 'Nenhum cliente cadastrado ainda' }
                        </p>
    {
        !search && (
            <Button 
                className="mt-4"
        onClick = {() => { setEditingClient(null); setFormOpen(true); }
    }
              >
        <Plus className="h-4 w-4 mr-2" />
            Cadastrar primeiro cliente
                </Button>
            )
}
</CardContent>
    </Card>
      ) : (
    <Card className= "border-0 shadow-sm overflow-hidden" >
    <Table>
    <TableHeader>
    <TableRow className="bg-slate-50" >
        <TableHead>Nome </TableHead>
        < TableHead > Email </TableHead>
        <TableHead className="hidden md:table-cell">WhatsApp</TableHead>
            < TableHead className = "hidden lg:table-cell" > Cidade / UF </TableHead>
                < TableHead > Status </TableHead>
                < TableHead className = "w-12" > </TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
{
    filteredClients.map((client) => (
        <TableRow key= { client.id } className = "hover:bg-slate-50" >
        <TableCell className="font-medium" > { client.name } </TableCell>
    < TableCell className = "text-slate-500" > { client.email } </TableCell>
    <TableCell className="hidden md:table-cell text-slate-500">
        {client.whatsapp || client.phone || '-'}
    </TableCell>
    < TableCell className = "hidden lg:table-cell text-slate-500" >
    { client.city && client.state ? `${client.city}/${client.state}` : '-' }
    </TableCell>
    < TableCell >
    <Badge 
                      variant="outline"
                      className = {
            client.status === 'active'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-50 text-slate-600 border-slate-200'
        }
        >
        { client.status === 'active' ? 'Ativo' : 'Inativo' }
        </Badge>
        </TableCell>
        < TableCell >
        <DropdownMenu>
        <DropdownMenuTrigger asChild >
        <Button variant="ghost" size = "icon" >
        <MoreHorizontal className="h-4 w-4" />
        </Button>
        </DropdownMenuTrigger>
    < DropdownMenuContent align = "end" >
    <DropdownMenuItem onClick={() => handleEdit(client)}>
        <Pencil className="h-4 w-4 mr-2" />
            Editar
            </DropdownMenuItem>
            < DropdownMenuItem
onClick = {() => handleDelete(client)}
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

{/* Form Sheet */ }
<ClientForm
        open={ formOpen }
onOpenChange = { setFormOpen }
client = { editingClient }
onSave = { handleSave }
saving = { createMutation.isPending || updateMutation.isPending }
    />

    {/* Delete Dialog */ }
    < AlertDialog open = { deleteDialogOpen } onOpenChange = { setDeleteDialogOpen } >
        <AlertDialogContent>
        <AlertDialogHeader>
        <AlertDialogTitle>Excluir cliente ? </AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o cliente "{clientToDelete?.name}" ?
    Esta ação não pode ser desfeita.
            </AlertDialogDescription>
        </AlertDialogHeader>
        < AlertDialogFooter >
        <AlertDialogCancel>Cancelar </AlertDialogCancel>
        < AlertDialogAction
onClick = {() => deleteMutation.mutate(clientToDelete.id)}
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