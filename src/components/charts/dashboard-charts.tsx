"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import {
  formatChartAxisThousands,
  formatCurrency,
  formatFreedomScore,
  formatShareOfTotal,
} from "@/lib/format";

interface NetWorthChartProps {
  data: { name: string; value: number; color: string }[];
}

export function NetWorthChart({ data }: NetWorthChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const item = payload[0].payload as (typeof data)[0];
              return (
                <div className="rounded-lg bg-surface-elevated px-3 py-2 text-sm ring-1 ring-border">
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-muted">
                    {formatCurrency(item.value)} ({formatShareOfTotal(item.value, total)})
                  </p>
                </div>
              );
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap justify-center gap-4">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-muted">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface PassiveIncomeChartProps {
  data: { name: string; value: number }[];
}

export function PassiveIncomeChart({ data }: PassiveIncomeChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatChartAxisThousands}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="rounded-lg bg-surface-elevated px-3 py-2 text-sm ring-1 ring-border">
                  <p className="font-medium text-foreground">{payload[0].payload.name}</p>
                  <p className="text-emerald-400">
                    {formatCurrency(payload[0].value as number)}/yr
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#34d399"
            strokeWidth={2}
            fill="url(#incomeGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface FreedomProgressChartProps {
  current: number;
  target: number;
  projectedAge: number;
  targetAge: number;
}

export function FreedomProgressChart({
  current,
  target,
  projectedAge,
  targetAge,
}: FreedomProgressChartProps) {
  const percentage = Math.min((current / target) * 100, 100);

  return (
    <div className="space-y-4">
      <div className="relative h-4 overflow-hidden rounded-full bg-surface-elevated ring-1 ring-border">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>{formatCurrency(current)}/yr passive</span>
        <span>Target {formatCurrency(target, { mode: "dashboard" })}/yr</span>
      </div>
      <div className="grid grid-cols-2 gap-4 pt-2">
        <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
          <p className="text-xs text-muted">Freedom Score</p>
          <p className="mt-1 text-xl font-semibold text-emerald-400">
            {formatFreedomScore(percentage)}
          </p>
        </div>
        <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
          <p className="text-xs text-muted">Projected work-optional</p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            Age {projectedAge}
            {projectedAge <= targetAge && (
              <span className="ml-1 text-xs font-normal text-emerald-400">on track</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

interface RetirementChartProps {
  data: {
    age: number;
    netWorth: number;
    passiveIncome: number;
    freedomPercentage: number;
  }[];
}

export function RetirementChart({ data }: RetirementChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="age"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatChartAxisThousands}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const item = payload[0].payload as (typeof data)[0];
              return (
                <div className="rounded-lg bg-surface-elevated px-3 py-2 text-sm ring-1 ring-border">
                  <p className="font-medium text-foreground">Age {label}</p>
                  <p className="text-blue-400">Net worth {formatCurrency(item.netWorth)}</p>
                  <p className="text-emerald-400">
                    Passive {formatCurrency(item.passiveIncome)}/yr
                  </p>
                  <p className="text-muted">
                    Freedom {formatFreedomScore(item.freedomPercentage)}
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="netWorth"
            stroke="#60a5fa"
            strokeWidth={2}
            fill="url(#netWorthGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
