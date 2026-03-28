import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { format, subDays, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DollarSign, TrendingUp, ShoppingCart, Package } from 'lucide-react';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const paymentLabels = {
    cash: 'Dinheiro',
    credit_card: 'Crédito',
    debit_card: 'Débito',
    pix: 'PIX',
    transfer: 'Transferência',
};

const categoryLabels = {
    electronics: 'Eletrônicos',
    clothing: 'Vestuário',
    food: 'Alimentos',
    services: 'Serviços',
    other: 'Outros',
};

export default function Reports() {
    const [period, setPeriod] = useState('30');

    const { data: sales = [], isLoading: loadingSales } = useQuery({
        queryKey: ['sales'],
        queryFn: () => base44.entities.Sale.list('-created_date', 500),
    });

    const { data: products = [], isLoading: loadingProducts } = useQuery({
        queryKey: ['products'],
        queryFn: () => base44.entities.Product.list(),
    });

    const { data: clients = [], isLoading: loadingClients } = useQuery({
        queryKey: ['clients'],
        queryFn: () => base44.entities.Client.list(),
    });

    const isLoading = loadingSales || loadingProducts || loadingClients;

    // Filter sales by period
    const getFilteredSales = () => {
        const now = new Date();
        let startDate;

        if (period === 'today') {
            startDate = new Date(now.setHours(0, 0, 0, 0));
        } else if (period === 'month') {
            startDate = startOfMonth(now);
        } else {
            startDate = subDays(now, parseInt(period));
        }

        return sales.filter(sale => {
            if (!sale.created_date) return false;
            return new Date(sale.created_date) >= startDate && sale.status === 'completed';
        });
    };

    const filteredSales = getFilteredSales();

    // Calculate metrics
    const totalRevenue = filteredSales.reduce((sum, s) => sum + (s.total || 0), 0);
    const totalSales = filteredSales.length;
    const avgTicket = totalSales > 0 ? totalRevenue / totalSales : 0;

    const totalCost = filteredSales.reduce((sum, s) => {
        const saleCost = (s.items || []).reduce((itemSum, item) => {
            return itemSum + ((item.cost || 0) * (item.quantity || 1));
        }, 0);
        return sum + saleCost;
    }, 0);

    const grossProfit = totalRevenue - totalCost;

    // Payment methods distribution
    const getPaymentData = () => {
        const paymentCounts = {};
        filteredSales.forEach(sale => {
            const method = sale.payment_method || 'other';
            paymentCounts[method] = (paymentCounts[method] || 0) + (sale.total || 0);
        });

        return Object.entries(paymentCounts).map(([name, value]) => ({
            name: paymentLabels[name] || name,
            value
        }));
    };

    // Top products
    const getTopProducts = () => {
        const productSales = {};

        filteredSales.forEach(sale => {
            if (sale.items) {
                sale.items.forEach(item => {
                    if (item.product_name) {
                        if (!productSales[item.product_name]) {
                            productSales[item.product_name] = { quantity: 0, revenue: 0 };
                        }
                        productSales[item.product_name].quantity += item.quantity || 0;
                        productSales[item.product_name].revenue += item.total || 0;
                    }
                });
            }
        });

        return Object.entries(productSales)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
    };

    // Daily sales for chart
    const getDailySalesData = () => {
        const days = period === 'today' ? 1 : period === 'month' ? 30 : parseInt(period);
        const data = [];

        for (let i = days - 1; i >= 0; i--) {
            const date = subDays(new Date(), i);
            const dayStart = new Date(date.setHours(0, 0, 0, 0));
            const dayEnd = new Date(date.setHours(23, 59, 59, 999));

            const daySales = filteredSales.filter(sale => {
                const saleDate = new Date(sale.created_date);
                return saleDate >= dayStart && saleDate <= dayEnd;
            });

            data.push({
                name: format(date, days > 7 ? 'dd/MM' : 'EEE', { locale: ptBR }),
                vendas: daySales.reduce((sum, s) => sum + (s.total || 0), 0)
            });
        }

        return data;
    };

    // Category distribution
    const getCategoryData = () => {
        const categoryCounts = {};

        products.forEach(product => {
            const cat = product.category || 'other';
            categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        });

        return Object.entries(categoryCounts).map(([name, value]) => ({
            name: categoryLabels[name] || name,
            value
        }));
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => (
                        <Skeleton key={i} className="h-32 rounded-xl" />
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Skeleton className="h-80 rounded-xl" />
                    <Skeleton className="h-80 rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Relatórios</h1>
                    <p className="text-slate-500 mt-1">Análise de desempenho do seu negócio</p>
                </div>
                <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger className="w-48">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="today">Hoje</SelectItem>
                        <SelectItem value="7">Últimos 7 dias</SelectItem>
                        <SelectItem value="30">Últimos 30 dias</SelectItem>
                        <SelectItem value="month">Este mês</SelectItem>
                        <SelectItem value="90">Últimos 90 dias</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Receita Total</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">
                                    R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                                <DollarSign className="h-6 w-6 text-indigo-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Total de Vendas</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{totalSales}</p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <ShoppingCart className="h-6 w-6 text-emerald-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Ticket Médio</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">
                                    R$ {avgTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-amber-100 flex items-center justify-center">
                                <TrendingUp className="h-6 w-6 text-amber-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Lucro Bruto</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">
                                    R$ {grossProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
                                <DollarSign className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sales Chart */}
                <Card className="border-0 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Vendas por Dia</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={getDailySalesData()}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                    />
                                    <YAxis

                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                        tickFormatter={(value) => `R$ ${value}`}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#fff',
                                            border: 'none',
                                            borderRadius: '12px',
                                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                        }}
                                        formatter={(value) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Vendas']}
                                    />
                                    <Bar dataKey="vendas" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Categories Pie Chart */}
                <Card className="border-0 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Vendas por Categoria</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={getCategoryData()}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {getCategoryData().map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Payment Methods */}
                <Card className="border-0 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Métodos de Pagamento</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={getPaymentData()}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={80}
                                        dataKey="value"
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {getPaymentData().map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Top Products */}
                <Card className="border-0 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Produtos Mais Vendidos</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produto</TableHead>
                                    <TableHead className="text-right">Qtd</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {getTopProducts().map((product, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium text-slate-900">{product.name}</TableCell>
                                        <TableCell className="text-right text-slate-500">{product.quantity}</TableCell>
                                        <TableCell className="text-right font-medium text-slate-900">
                                            R$ {product.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
