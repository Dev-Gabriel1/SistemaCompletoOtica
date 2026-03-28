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
import { Search, MoreHorizontal, Zap, CheckCircle, Clock, Package, Filter } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const productionStatus = {
    em_producao: { label: '🔄 Em Laboratório', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    pronto: { label: '✅ Pronto para Entrega', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    entregue: { label: '📦 Entregue ao Cliente', color: 'bg-slate-50 text-slate-600 border-slate-200' },
    atrasado: { label: '⚠️ Atrasado', color: 'bg-red-50 text-red-700 border-red-200' },
};

export default function Production() {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('processing'); // processing = em_producao + pronto
    const queryClient = useQueryClient();

    // 1. Carregar Pedidos
    const { data: orders = [], isLoading: loadingOrders } = useQuery({
        queryKey: ['sales'],
        queryFn: () => base44.entities.Sale.list('-created_date', 500),
    });

    // 2. Carregar Status de Produção
    const { data: productions = [], isLoading: loadingProd } = useQuery({
        queryKey: ['productions'],
        queryFn: () => base44.entities.Production.list(),
    });

    // 3. Mutação para Atualizar Status
    const updateProduction = useMutation({
        mutationFn: ({ id, status }) => base44.entities.Production.update(id, { status }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productions'] });
            toast.success('Status de produção atualizado!');
        },
    });

    // Cruzamento de Dados
    const productionList = orders.map(order => {
        const prod = productions.find(p => p.sale_id === order.id);
        return {
            ...order,
            prod_id: prod?.id,
            prod_status: prod?.status || 'pendente',
            days_in_lab: differenceInDays(new Date(), new Date(order.created_date || order.created_at))
        };
    }).filter(item => {
        // Se ainda não tem registro de produção, e é um pedido válido, mostramos como "pendente/laboratório"
        if (statusFilter === 'processing') {
            return item.prod_status === 'em_producao' || item.prod_status === 'pendente' || item.prod_status === 'pronto';
        }
        if (statusFilter === 'all') return true;
        return item.prod_status === statusFilter;
    });

    const filteredProduction = productionList.filter(item =>
        item.client_name?.toLowerCase().includes(search.toLowerCase()) ||
        item.id?.includes(search)
    );

    if (loadingOrders || loadingProd) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-96 rounded-xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Zap className="h-6 w-6 text-indigo-500" />
                        Acompanhamento de Produção
                    </h1>
                    <p className="text-slate-500 mt-1">Gerencie os pedidos em laboratório e processos de montagem.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Buscar por cliente ou OS..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <div className="flex gap-2">
                    <Button 
                        variant={statusFilter === 'processing' ? 'default' : 'outline'}
                        onClick={() => setStatusFilter('processing')}
                        size="sm"
                    >
                        Em Processo
                    </Button>
                    <Button 
                        variant={statusFilter === 'entregue' ? 'default' : 'outline'}
                        onClick={() => setStatusFilter('entregue')}
                        size="sm"
                    >
                        Entregues
                    </Button>
                    <Button 
                        variant={statusFilter === 'all' ? 'default' : 'outline'}
                        onClick={() => setStatusFilter('all')}
                        size="sm"
                    >
                        Todos
                    </Button>
                </div>
            </div>

            {/* Table */}
            {filteredProduction.length === 0 ? (
                <Card className="border-0 shadow-sm">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-slate-500">
                        <Package className="h-12 w-12 mb-4 opacity-20" />
                        <p>Nenhum pedido em produção nesta fase.</p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="border-0 shadow-sm overflow-hidden text-sm">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                <TableHead>Pedido/OS</TableHead>
                                <TableHead>Cliente</TableHead>
                                <TableHead>Data OS</TableHead>
                                <TableHead>Dias em Lab.</TableHead>
                                <TableHead>Status Atual</TableHead>
                                <TableHead className="w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredProduction.map((item) => (
                                <TableRow key={item.id} className="hover:bg-slate-50">
                                    <TableCell className="font-mono font-bold">#{item.id?.substring(0, 8)}</TableCell>
                                    <TableCell className="font-medium">{item.customer_name || item.client_name || 'N/A'}</TableCell>
                                    <TableCell>
                                        {item.created_date || item.created_at ? format(new Date(item.created_date || item.created_at), "dd/MM/yyyy", { locale: ptBR }) : '-'}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {item.days_in_lab > 5 ? <Clock className="h-4 w-4 text-red-500" /> : <Clock className="h-4 w-4 text-slate-400" />}
                                            {item.days_in_lab} dias
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={productionStatus[item.prod_status]?.color || 'bg-slate-50'}>
                                            {productionStatus[item.prod_status]?.label || '🆕 Aguardando Lab.'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem 
                                                    onClick={() => item.prod_id ? updateProduction.mutate({ id: item.prod_id, status: 'em_producao' }) : toast.error('Registro de produção não encontrado')}
                                                >
                                                    Mover para Laboratório
                                                </DropdownMenuItem>
                                                <DropdownMenuItem 
                                                    onClick={() => item.prod_id ? updateProduction.mutate({ id: item.prod_id, status: 'pronto' }) : toast.error('Registro de produção não encontrado')}
                                                >
                                                    Marcar como PRONTO
                                                </DropdownMenuItem>
                                                <DropdownMenuItem 
                                                    onClick={() => item.prod_id ? updateProduction.mutate({ id: item.prod_id, status: 'entregue' }) : toast.error('Registro de produção não encontrado')}
                                                >
                                                    Confirmar ENTREGA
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
        </div>
    );
}