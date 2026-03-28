import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const statusColors = {
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const statusLabels = {
    completed: "Concluída",
    pending: "Pendente",
    cancelled: "Cancelada",
};

export default function RecentSales({ sales }) {
    if (!sales || sales.length === 0) {
        return (
            <Card className="border-0 shadow-sm">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">Vendas Recentes</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-slate-500 text-center py-8">Nenhuma venda registrada</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-0 shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg font-semibold">Vendas Recentes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {sales.slice(0, 5).map((sale) => (
                    <div
                        key={sale.id}
                        className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                        <div className="flex-1">
                            <p className="font-medium text-slate-900">{sale.client_name || 'Cliente não informado'}</p>
                            <p className="text-sm text-slate-500">
                                {format(new Date(sale.created_date), "dd MMM, HH:mm", { locale: ptBR })}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="font-semibold text-slate-900">
                                R$ {sale.total?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </p>
                            <Badge variant="outline" className={statusColors[sale.status]}>
                                {statusLabels[sale.status]}
                            </Badge>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}