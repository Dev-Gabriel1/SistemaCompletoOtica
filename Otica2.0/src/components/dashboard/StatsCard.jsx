import React from 'react';
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StatsCard({ title, value, subtitle, icon: Icon, trend, color = "indigo" }) {
    const colors = {
        indigo: "from-indigo-500 to-indigo-600",
        emerald: "from-emerald-500 to-emerald-600",
        amber: "from-amber-500 to-amber-600",
        rose: "from-rose-500 to-rose-600",
    };

    return (
        <Card className="relative overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="p-6">
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-slate-500">{title}</p>
                        <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
                        {subtitle && (
                            <p className="text-sm text-slate-500">{subtitle}</p>
                        )}
                        {trend && (
                            <div className={cn(
                                "inline-flex items-center text-xs font-medium px-2 py-1 rounded-full",
                                trend > 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                            )}>
                                {trend > 0 ? "+" : ""}{trend}% este mês
                            </div>
                        )}
                    </div>
                    <div className={cn(
                        "h-12 w-12 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg",
                        colors[color]
                    )}>
                        <Icon className="h-6 w-6 text-white" />
                    </div>
                </div>
            </div>
            <div className={cn(
                "absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r",
                colors[color]
            )} />
        </Card>
    );
}