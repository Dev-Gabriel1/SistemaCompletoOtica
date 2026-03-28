import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Users, Package, ShoppingCart, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import StatsCard from '../components/dashboard/StatsCard';
import RecentSales from '../components/dashboard/RecentSales';
import SalesChart from '../components/dashboard/SalesChart';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
    const { data: clients = [], isLoading: loadingClients } = useQuery({
        queryKey: ['clients'],
        queryFn: () => base44.entities.Client.list(),
    });

    const { data: sales = [], isLoading: loadingSales } = useQuery({
        queryKey: ['sales'],
        queryFn: () => base44.entities.Sale.list('-created_date', 200),
    });

    const { data: productions = [], isLoading: loadingProductions } = useQuery({
        queryKey: ['productions'],
        queryFn: () => base44.entities.Production.list(),
    });

    const { data: expenses = [], isLoading: loadingExpenses } = useQuery({
        queryKey: ['expenses'],
        queryFn: () => base44.entities.Expense.list('-expense_date', 100),
    });

    const isLoading = loadingClients || loadingSales || loadingProductions || loadingExpenses;

    // Calculate stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySales = sales.filter(s => {
        if (!s.created_date) return false;
        const saleDate = new Date(s.created_date);
        saleDate.setHours(0, 0, 0, 0);
        return saleDate.getTime() === today.getTime() && s.status === 'completed';
    });

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthSales = sales.filter(s => {
        if (!s.created_date) return false;
        const saleDate = new Date(s.created_date);
        return saleDate >= monthStart && s.status === 'completed';
    });

    const todayRevenue = todaySales.reduce((sum, s) => sum + (s.total || 0), 0);
    const monthRevenue = monthSales.reduce((sum, s) => sum + (s.total || 0), 0);
    const avgTicket = todaySales.length > 0 ? todayRevenue / todaySales.length : 0;

    const inProduction = productions.filter(p => p.status === 'em_producao').length;
    const readyForPickup = productions.filter(p => p.status === 'pronto').length;

    const dayExpenses = expenses.filter(e => {
        if (!e.expense_date) return false;
        const expDate = new Date(e.expense_date);
        expDate.setHours(0, 0, 0, 0);
        return expDate.getTime() === today.getTime() && e.status === 'pago';
    }).reduce((sum, e) => sum + (e.amount || 0), 0);

    const dailyProfit = todayRevenue - dayExpenses;

    // Prepare chart data
    const getChartData = () => {
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        const currentYear = new Date().getFullYear();
        const monthlySales = {};

        sales.forEach(sale => {
            if (sale.status === 'completed' && sale.created_date) {
                const date = new Date(sale.created_date);
                if (date.getFullYear() === currentYear) {
                    const month = date.getMonth();
                    monthlySales[month] = (monthlySales[month] || 0) + (sale.total || 0);
                }
            }
        });

        return months.map((name, index) => ({
            name,
            value: monthlySales[index] || 0
        }));
    };

    // Get pending productions
    const getPendingProductions = () => {
        return productions
            .filter(p => ['em_producao', 'atrasado'].includes(p.status))
            .sort((a, b) => {
                if (a.status === 'atrasado') return -1;
                return 0;
            })
            .slice(0, 5);
    };

    if (isLoading) {
        return (
            <div className= "space-y-6" >
            <div>
            <Skeleton className="h-8 w-48 mb-2" />
                <Skeleton className="h-4 w-64" />
                    </div>
                    < div className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" >
                    {
                        [1, 2, 3, 4].map(i => (
                            <Skeleton key= { i } className = "h-32 rounded-xl" />
          ))
                    }
                        </div>
                        < div className = "grid grid-cols-1 lg:grid-cols-2 gap-6" >
                            <Skeleton className="h-96 rounded-xl" />
                                <Skeleton className="h-96 rounded-xl" />
                                    </div>
                                    </div>
    );
    }

    return (
        <div className= "space-y-6" >
        {/* Header */ }
        < div >
        <h1 className="text-2xl font-bold text-slate-900" > Dashboard </h1>
            < p className = "text-slate-500 mt-1" > Visão geral do seu negócio </p>
                </div>

      {/* Stats Cards */ }
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" >
        <StatsCard
          title="Faturamento Hoje"
    value = {`R$ ${todayRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
}
icon = { DollarSign }
color = "indigo"
    />
    <StatsCard
          title="Faturamento Mês"
value = {`R$ ${monthRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
subtitle = {`${monthSales.length} vendas`}
icon = { ShoppingCart }
color = "emerald"
    />
    <StatsCard
          title="Ticket Médio"
value = {`R$ ${avgTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
icon = { TrendingUp }
color = "amber"
    />
    <StatsCard
          title="Lucro Hoje"
value = {`R$ ${dailyProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
icon = { AlertCircle }
color = "rose"
    />
    </div>

{/* Production Status */ }
<div className="grid grid-cols-1 md:grid-cols-2 gap-4" >
    <Card className="border-0 shadow-sm bg-gradient-to-br from-orange-50 to-orange-100 border-l-4 border-orange-500" >
        <CardContent className="p-6" >
            <div className="flex items-center justify-between" >
                <div>
                <p className="text-sm text-orange-600 font-medium" > Pedidos em Produção </p>
                    < p className = "text-3xl font-bold text-orange-700 mt-2" > { inProduction } </p>
                        </div>
                        < AlertCircle className = "h-12 w-12 text-orange-500 opacity-20" />
                            </div>
                            </CardContent>
                            </Card>

                            < Card className = "border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100 border-l-4 border-green-500" >
                                <CardContent className="p-6" >
                                    <div className="flex items-center justify-between" >
                                        <div>
                                        <p className="text-sm text-green-600 font-medium" > Prontos para Retirada </p>
                                            < p className = "text-3xl font-bold text-green-700 mt-2" > { readyForPickup } </p>
                                                </div>
                                                < ShoppingCart className = "h-12 w-12 text-green-500 opacity-20" />
                                                    </div>
                                                    </CardContent>
                                                    </Card>
                                                    </div>

{/* Charts and Recent Sales */ }
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6" >
    <SalesChart data={ getChartData() } />
        < RecentSales sales = { sales } />
            </div>

{/* Pending Productions */ }
<div>
    <h2 className="text-lg font-semibold text-slate-900 mb-4" > Pedidos Pendentes </h2>
        < Card className = "border-0 shadow-sm" >
            <CardContent className="p-6" >
            {
                getPendingProductions().length > 0 ? (
                    <div className= "space-y-3" >
                    {
                        getPendingProductions().map((prod) => (
                            <div 
                    key= { prod.id } 
                    className = {`p-4 rounded-lg border-l-4 ${prod.status === 'atrasado'
                                    ? 'bg-red-50 border-red-500'
                                    : 'bg-orange-50 border-orange-500'
                                }`}
                    >
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="font-medium text-slate-900"> { prod.client_name } </p>
                                < p className="text-sm text-slate-500" >
                                { prod.frame && prod.lens ? `${prod.frame} com ${prod.lens}` : 'Pedido registrado' }
                                </p>
                        {
    prod.expected_delivery_date && (
        <p className="text-xs text-slate-500 mt-1" >
            Previsão: { format(new Date(prod.expected_delivery_date), "dd MMM", { locale: ptBR }) }
    </p>
                        )
}
</div>
    < Badge
className = { prod.status === 'atrasado' ? 'bg-red-600' : 'bg-orange-600' }
    >
    { prod.status === 'atrasado' ? 'Atrasado' : 'Em Produção' }
    </Badge>
    </div>
    </div>
                ))}
</div>
            ) : (
    <p className= "text-slate-500 text-center py-8" > Nenhum pedido pendente 🎉</p>
            )}
</CardContent>
    </Card>
    </div>
    </div>
  );
}