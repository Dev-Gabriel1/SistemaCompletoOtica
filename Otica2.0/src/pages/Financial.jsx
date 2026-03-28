import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ExpenseForm from '../components/financial/ExpenseForm';

const categoryLabels = {
    laboratorio: 'Laboratório',
    fornecedor: 'Fornecedor',
    aluguel: 'Aluguel',
    utilidades: 'Utilidades',
    funcionario: 'Funcionário',
    marketing: 'Marketing',
    outro: 'Outro',
};

const categoryColors = {
    laboratorio: 'bg-blue-50 text-blue-700 border-blue-200',
    fornecedor: 'bg-purple-50 text-purple-700 border-purple-200',
    aluguel: 'bg-orange-50 text-orange-700 border-orange-200',
    utilidades: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    funcionario: 'bg-pink-50 text-pink-700 border-pink-200',
    marketing: 'bg-green-50 text-green-700 border-green-200',
    outro: 'bg-slate-50 text-slate-700 border-slate-200',
};

export default function Financial() {
    const [period, setPeriod] = useState('30');
    const [formOpen, setFormOpen] = useState(false);

    const queryClient = useQueryClient();

    const { data: sales = [], isLoading: loadingSales } = useQuery({
        queryKey: ['sales'],
        queryFn: () => base44.entities.Sale.list('-created_date', 500),
    });

    const { data: expenses = [], isLoading: loadingExpenses } = useQuery({
        queryKey: ['expenses'],
        queryFn: () => base44.entities.Expense.list('-expense_date', 200),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Expense.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            setFormOpen(false);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Expense.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
        },
    });

    const isLoading = loadingSales || loadingExpenses;

    // Filter by period
    const getFilteredByPeriod = (data) => {
        const now = new Date();
        let startDate;

        if (period === 'today') {
            startDate = new Date(now.setHours(0, 0, 0, 0));
        } else if (period === 'month') {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        } else {
            startDate = new Date(now);
            startDate.setDate(startDate.getDate() - parseInt(period));
        }

        return data.filter(item => {
            const dateField = item.created_date || item.expense_date;
            if (!dateField) return false;
            return new Date(dateField) >= startDate;
        });
    };

    const filteredSales = getFilteredByPeriod(sales).filter(s => s.status === 'completed');
    const filteredExpenses = getFilteredByPeriod(expenses).filter(e => e.status === 'pago');

    const totalIncome = filteredSales.reduce((sum, s) => sum + (s.total || 0), 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const profit = totalIncome - totalExpenses;

    if (isLoading) {
        return (
            <div className= "space-y-6" >
            <Skeleton className="h-8 w-32" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4" >
                {
                    [1, 2, 3].map(i => (
                        <Skeleton key= { i } className = "h-32 rounded-xl" />
          ))
                }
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
            <h1 className="text-2xl font-bold text-slate-900" > Financeiro </h1>
                < p className = "text-slate-500 mt-1" > Controle de entradas e saídas </p>
                    </div>
                    < div className = "flex gap-2" >
                        <Select value={ period } onValueChange = { setPeriod } >
                            <SelectTrigger className="w-48" >
                                <SelectValue />
                                </SelectTrigger>
                                < SelectContent >
                                <SelectItem value="today" > Hoje </SelectItem>
                                    < SelectItem value = "7" > Últimos 7 dias </SelectItem>
                                        < SelectItem value = "30" > Últimos 30 dias </SelectItem>
                                            < SelectItem value = "month" > Este mês </SelectItem>
                                                </SelectContent>
                                                </Select>
                                                < Button onClick = {() => setFormOpen(true)
}>
    <Plus className="h-4 w-4 mr-2" />
        Nova Despesa
            </Button>
            </div>
            </div>

{/* Summary Cards */ }
<div className="grid grid-cols-1 md:grid-cols-3 gap-4" >
    <Card className="border-0 shadow-sm bg-emerald-50 border-l-4 border-emerald-500" >
        <CardContent className="p-6" >
            <div className="flex items-center justify-between" >
                <div>
                <p className="text-sm text-emerald-600 font-medium" > Total de Entradas </p>
                    < p className = "text-2xl font-bold text-emerald-700 mt-2" >
                        R$ { totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }
</p>
    </div>
    < TrendingUp className = "h-12 w-12 text-emerald-500 opacity-20" />
        </div>
        </CardContent>
        </Card>

        < Card className = "border-0 shadow-sm bg-red-50 border-l-4 border-red-500" >
            <CardContent className="p-6" >
                <div className="flex items-center justify-between" >
                    <div>
                    <p className="text-sm text-red-600 font-medium" > Total de Saídas </p>
                        < p className = "text-2xl font-bold text-red-700 mt-2" >
                            R$ { totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }
</p>
    </div>
    < TrendingDown className = "h-12 w-12 text-red-500 opacity-20" />
        </div>
        </CardContent>
        </Card>

        < Card className = {`border-0 shadow-sm ${profit >= 0 ? 'bg-blue-50 border-l-4 border-blue-500' : 'bg-orange-50 border-l-4 border-orange-500'}`}>
            <CardContent className="p-6" >
                <div className="flex items-center justify-between" >
                    <div>
                    <p className={ `text-sm font-medium ${profit >= 0 ? 'text-blue-600' : 'text-orange-600'}` }> Saldo </p>
                        < p className = {`text-2xl font-bold mt-2 ${profit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                            R$ { profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }
</p>
    </div>
    </div>
    </CardContent>
    </Card>
    </div>

{/* Expenses Table */ }
<Card className="border-0 shadow-sm" >
    <CardHeader className="bg-slate-50" >
        <CardTitle className="text-lg" > Despesas </CardTitle>
            </CardHeader>
            < CardContent className = "p-0" >
                {
                    filteredExpenses.length === 0 ? (
                        <div className= "flex items-center justify-center py-12 text-slate-500" >
                        Nenhuma despesa registrada neste período
                        </ div >
          ) : (
    <Table>
    <TableHeader>
    <TableRow>
    <TableHead>Descrição </TableHead>
    < TableHead className = "hidden md:table-cell" > Categoria </TableHead>
        < TableHead > Valor </TableHead>
        < TableHead className = "hidden md:table-cell" > Data </TableHead>
            < TableHead className = "w-12" > </TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
{
    filteredExpenses.map((expense) => (
        <TableRow key= { expense.id } className = "hover:bg-slate-50" >
        <TableCell>
        <div>
        <p className="font-medium" > { expense.description } </p>
                        {
            expense.supplier && (
                <p className="text-xs text-slate-500"> { expense.supplier } </p>
                        )
}
</div>
    </TableCell>
    < TableCell className = "hidden md:table-cell" >
        <Badge variant="outline" className = { categoryColors[expense.category]} >
            { categoryLabels[expense.category]}
            </Badge>
            </TableCell>
            < TableCell className = "font-semibold" >
                R$ { expense.amount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }
</TableCell>
    < TableCell className = "hidden md:table-cell text-sm" >
        { format(new Date(expense.expense_date), "dd/MM/yyyy", { locale: ptBR })}
</TableCell>
    < TableCell >
    <Button 
                        variant="ghost"
size = "icon"
onClick = {() => deleteMutation.mutate(expense.id)}
                      >
    <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
        </TableCell>
        </TableRow>
                ))}
</TableBody>
    </Table>
          )}
</CardContent>
    </Card>

{/* Form */ }
<ExpenseForm
        open={ formOpen }
onOpenChange = { setFormOpen }
onSave = {(data) => createMutation.mutate(data)}
saving = { createMutation.isPending }
    />
    </div>
  );
}