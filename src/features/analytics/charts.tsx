"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { toPersianDigits } from "@/lib/utils";

const COLORS = ["#6366f1", "#8b5cf6", "#a855f7", "#d946ef", "#ec4899", "#f43f5e"];

interface ChartProps {
  data: Record<string, unknown>[];
}

export function VelocityChart({ data }: ChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="sprint" className="text-xs" tickFormatter={(v) => toPersianDigits(v)} />
        <YAxis tickFormatter={(v) => toPersianDigits(v)} />
        <Tooltip labelFormatter={(v) => toPersianDigits(String(v))} formatter={(v) => [toPersianDigits(String(v)), ""]} />
        <Bar dataKey="completed" name="تکمیل شده" fill="#6366f1" radius={[4, 4, 0, 0]} />
        <Bar dataKey="planned" name="برنامه‌ریزی" fill="#c7d2fe" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function BurndownChart({ data }: ChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="date" tickFormatter={(v) => toPersianDigits(String(v).slice(5))} />
        <YAxis tickFormatter={(v) => toPersianDigits(v)} />
        <Tooltip labelFormatter={(v) => toPersianDigits(String(v))} formatter={(v) => [toPersianDigits(String(v)), ""]} />
        <Line type="monotone" dataKey="remaining" name="باقیمانده" stroke="#6366f1" strokeWidth={2} />
        <Line type="monotone" dataKey="ideal" name="ایده‌آل" stroke="#94a3b8" strokeDasharray="5 5" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function StatusPieChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
          label={({ name, percent }) => `${name} ${toPersianDigits(Math.round(percent * 100))}٪`}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(v) => [toPersianDigits(String(v)), ""]} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function WorkloadChart({ data }: ChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis type="number" tickFormatter={(v) => toPersianDigits(v)} />
        <YAxis type="category" dataKey="name" width={100} />
        <Tooltip formatter={(v) => [toPersianDigits(String(v)), ""]} />
        <Bar dataKey="count" name="وظایف" fill="#6366f1" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
