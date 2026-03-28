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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, MoreHorizontal, Eye, Trash2, Pencil } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import SaleForm from '../components/sales/SaleForm';
import { toast } from 'sonner';

const paymentLabels = {
    dinheiro: 'Dinheiro',
    pix: 'PIX',
    cartao: 'Cartão',
    conveniado: 'Conveniado',
    transfer: 'Transferência',
};

const statusColors = {
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const statusLabels = {
    completed: 'Concluída',
    pending: 'Pendente',
    cancelled: 'Cancelada',
};

export default function Sales() {
    const [search, setSearch] = useState('');
    const [period, setPeriod] = useState('30');
    const [formOpen, setFormOpen] = useState(false);

    const queryClient = useQueryClient();

    const { data: sales = [], isLoading } = useQuery({
        queryKey: ['sales'],
        queryFn: () => base44.entities.Sale.list('-created_date', 500),
    });

    const { data: productions = [] } = useQuery({
        queryKey: ['productions'],
        queryFn: () => base44.entities.Production.list(),
    });

    const { data: clients = [] } = useQuery({
        queryKey: ['clients'],
        queryFn: () => base44.entities.Client.list(),
    });

    const { data: products = [] } = useQuery({
        queryKey: ['products'],
        queryFn: () => base44.entities.Product.list(),
    });

    const { data: frames = [] } = useQuery({
        queryKey: ['frames'],
        queryFn: () => base44.entities.Frame.list(),
    });

    const { data: lenses = [] } = useQuery({
        queryKey: ['lenses'],
        queryFn: () => base44.entities.Lens.list(),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Sale.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales'] });
            setFormOpen(false);
            toast.success('Venda registrada com sucesso!');
        },
        onError: (error) => {
            console.error("Erro na Venda Admin:", error);
            toast.error(`Falha ao registrar venda: ${error?.message || error?.details || 'Erro desconhecido'}`);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Sale.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales'] });
            toast.success('Venda excluída com sucesso!');
        },
        onError: (error) => {
            toast.error(`Falha ao excluir venda: ${error?.message || error?.details || 'Erro desconhecido'}`);
        }
    });

    const handleSave = (data) => {
        createMutation.mutate(data);
    };

    // Filter by period
    const getFilteredSales = () => {
        const now = new Date();
        let startDate;

        if (period === 'today') {
            startDate = new Date(now.setHours(0, 0, 0, 0));
        } else {
            startDate = new Date(now);
            startDate.setDate(startDate.getDate() - parseInt(period));
        }

        return sales.filter(sale => {
            const dateStr = sale.created_date || sale.created_at;
            if (!dateStr) return false;
            return new Date(dateStr) >= startDate;
        });
    };

    const filteredSales = getFilteredSales().filter(sale =>
        sale.client_name?.toLowerCase().includes(search.toLowerCase()) ||
        sale.id?.includes(search)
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

    const totalRevenue = filteredSales
        .filter(s => s.status === 'completed')
        .reduce((sum, s) => sum + (s.total || (s.total_cents ? s.total_cents / 100 : 0) || 0), 0);

    return (
        <div className= "space-y-6" >
        {/* Header */ }
        < div className = "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" >
            <div>
            <h1 className="text-2xl font-bold text-slate-900" > Vendas </h1>
                < p className = "text-slate-500 mt-1" > Faturamento: R$ { totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) } </p>
                    </div>
                    < Button onClick = {() => setFormOpen(true)
}>
    <Plus className="h-4 w-4 mr-2" />
        Nova Venda
            </Button>
            </div>

{/* Filters */ }
<div className="flex flex-col sm:flex-row gap-4" >
    <div className="relative flex-1 max-w-md" >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
            placeholder="Buscar por cliente ou ID..."
value = { search }
onChange = {(e) => setSearch(e.target.value)}
className = "pl-10"
    />
    </div>
    < Select value = { period } onValueChange = { setPeriod } >
        <SelectTrigger className="w-48" >
            <SelectValue />
            </SelectTrigger>
            < SelectContent >
            <SelectItem value="today" > Hoje </SelectItem>
                < SelectItem value = "7" > Últimos 7 dias </SelectItem>
                    < SelectItem value = "30" > Últimos 30 dias </SelectItem>
                        < SelectItem value = "90" > Últimos 90 dias </SelectItem>
                            </SelectContent>
                            </Select>
                            </div>

{/* Table */ }
{
    filteredSales.length === 0 ? (
        <Card className= "border-0 shadow-sm" >
        <CardContent className="flex flex-col items-center justify-center py-16" >
            <p className="text-slate-500" > Nenhuma venda encontrada neste período </p>
                </CardContent>
                </Card>
      ) : (
        <Card className= "border-0 shadow-sm overflow-hidden" >
        <Table>
        <TableHeader>
        <TableRow className="bg-slate-50" >
            <TableHead>Data </TableHead>
            < TableHead > Cliente </TableHead>
            < TableHead > Valor </TableHead>
            < TableHead className = "hidden md:table-cell" > Pagamento </TableHead>
                < TableHead > Status </TableHead>
                < TableHead className = "w-12" > </TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
    {
        filteredSales.map((sale) => {
            const relatedProduction = productions.find(p => p.sale_id === sale.id);
            return (
                <TableRow key= { sale.id } className = "hover:bg-slate-50" >
                    <TableCell>
                        <span className="text-sm">
                            {sale.created_date || sale.created_at ? format(new Date(sale.created_date || sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR }) : '-'}
                        </span>
                    </TableCell>
                        <TableCell className="font-medium">{sale.customer_name || sale.client_name || 'Cliente não informado'}</TableCell>
                            <TableCell className="font-semibold">
                                R$ { ((sale.total || (sale.total_cents ? sale.total_cents / 100 : 0)) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }
                            </TableCell>
                < TableCell className = "hidden md:table-cell" >
                    <Badge variant="outline" className = "text-xs" >
                        { paymentLabels[sale.payment_method] || sale.payment_method }
                        </Badge>
                        </TableCell>
                        < TableCell >
                        <div className="flex flex-col gap-1" >
                            <Badge variant="outline" className = {`${statusColors[sale.status]} text-xs w-fit`
        }>
        { statusLabels[sale.status]}
        </Badge>
                        { relatedProduction && (
                <Badge variant="outline" className = "bg-blue-50 text-blue-700 border-blue-200 text-xs w-fit" >
                { relatedProduction.status === 'em_producao' && '🔄 Em Produção' }
                            { relatedProduction.status === 'pronto' && '✅ Pronto' }
                            { relatedProduction.status === 'entregue' && '📦 Entregue' }
                            { relatedProduction.status === 'atrasado' && '⚠️ Atrasado' }
            </Badge>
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
                    <DropdownMenuItem 
                            onClick={ () => deleteMutation.mutate(sale.id) }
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

{/* Form */ }
<SaleForm
        open={ formOpen }
onOpenChange = { setFormOpen }
clients = { clients }
products = { products }
frames = { frames }
lenses = { lenses }
onSave = { handleSave }
saving = { createMutation.isPending }
    />
    </div>
  );
}