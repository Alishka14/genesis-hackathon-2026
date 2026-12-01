"use client";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const AXIS = { fontSize: 12, fill: "#64748B" };
const GRID = "#E5E5E0";
const tooltipStyle = { border: "1px solid #101820", borderRadius: 2, fontSize: 13 };

/** Single-series horizontal bar chart: one hue, title names the series, so no legend box. */
export function HBar({ data, dataKey, color = "#101820", label, height }: { data: Array<Record<string, string | number>>; dataKey: string; color?: string; label: string; height?: number }) {
  return (
    <div style={{ height: height ?? Math.max(160, data.length * 36 + 40) }} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }} barCategoryGap={6}>
          <CartesianGrid horizontal={false} stroke={GRID} />
          <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="label" tick={{ ...AXIS, fill: "#101820" }} width={150} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: "rgba(16,24,32,0.05)" }} contentStyle={tooltipStyle} />
          <Bar dataKey={dataKey} name={label} fill={color} radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendLine({ data, dataKey, label, color = "#101820" }: { data: Array<Record<string, string | number>>; dataKey: string; label: string; color?: string }) {
  return (
    <div style={{ height: 220 }} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 16, top: 8, bottom: 4 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="day" tick={AXIS} tickFormatter={(d: string) => d.slice(5)} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} width={36} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "#64748B", strokeDasharray: "3 3" }} />
          <Line type="linear" dataKey={dataKey} name={label} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
