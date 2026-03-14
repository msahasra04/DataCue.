"use client"

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardResponse, ChartType } from "@/types"

const COLORS = ['#3b82f6', '#8b5cf6', '#14b8a6', '#fb7185', '#fbbf24', '#c084fc']

interface DashboardGridProps {
  data: DashboardResponse | null;
}

export function DashboardGrid({ data }: DashboardGridProps) {
  if (!data) return null;

  const { chart_config, data: chartData } = data;

  const renderChart = () => {
    switch (chart_config.chart_type) {
      case "bar":
      case "horizontal_bar":
        return (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={chartData}
              layout={chart_config.chart_type === "horizontal_bar" ? "vertical" : "horizontal"}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              {chart_config.chart_type === "horizontal_bar" ? (
                <>
                  <XAxis type="number" stroke="#9ca3af" />
                  <YAxis dataKey={chart_config.x_axis} type="category" stroke="#9ca3af" width={100} />
                </>
              ) : (
                <>
                  <XAxis dataKey={chart_config.x_axis} stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                </>
              )}
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(30, 35, 45, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              {Array.isArray(chart_config.y_axis) ? (
                chart_config.y_axis.map((y, idx) => (
                  <Bar key={y} dataKey={y} fill={COLORS[idx % COLORS.length]} radius={[4, 4, 0, 0]} />
                ))
              ) : (
                <Bar dataKey={chart_config.y_axis || ""} fill={COLORS[0]} radius={[4, 4, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        )

      case "line":
        return (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey={chart_config.x_axis} stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(30, 35, 45, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              {Array.isArray(chart_config.y_axis) ? (
                chart_config.y_axis.map((y, idx) => (
                  <Line key={y} type="monotone" dataKey={y} stroke={COLORS[idx % COLORS.length]} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                ))
              ) : (
                <Line type="monotone" dataKey={chart_config.y_axis || ""} stroke={COLORS[0]} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              )}
            </LineChart>
          </ResponsiveContainer>
        )

      case "pie":
        return (
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey={Array.isArray(chart_config.y_axis) ? chart_config.y_axis[0] : (chart_config.y_axis || "value")}
                nameKey={chart_config.x_axis}
                label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                 contentStyle={{ backgroundColor: 'rgba(30, 35, 45, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        )
      
      case "kpi":
        const kpiValue = chartData[0]?.[Array.isArray(chart_config.y_axis) ? chart_config.y_axis[0] : (chart_config.y_axis || "")];
        return (
          <div className="flex flex-col items-center justify-center p-8 h-full min-h-[250px]">
            <span className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-4">
              {chart_config.title}
            </span>
            <span className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-primary-purple">
              {typeof kpiValue === 'number' ? (kpiValue > 1000 ? kpiValue.toLocaleString() : kpiValue.toFixed(2)) : kpiValue}
            </span>
            {chart_config.filters && (
              <span className="mt-4 text-sm text-text-secondary bg-white/5 px-3 py-1 rounded-full border border-white/10">
                {chart_config.filters}
              </span>
            )}
          </div>
        )

      default:
        return <div className="p-8 text-center text-text-secondary">Unsupported chart type: {chart_config.chart_type}</div>
    }
  }

  return (
    <div className="w-full mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <Card className="w-full max-w-5xl mx-auto border-primary-blue/20 shadow-[0_0_40px_-10px_rgba(59,130,246,0.2)]">
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>{chart_config.title}</span>
            <span className="text-xs font-normal px-2 py-1 bg-primary-blue/20 text-primary-blue rounded-md border border-primary-blue/30">
              AI Generated
            </span>
          </CardTitle>
          <p className="text-sm text-text-secondary">
            {chart_config.filters ? `Filtered by: ${chart_config.filters}` : "All data"} 
            {" • "}
            {chartData.length} rows returned
          </p>
        </CardHeader>
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>
      
      {/* Raw Data Toggle (Optional) */}
      <details className="w-full max-w-5xl mx-auto mt-4 glass-pane p-4 rounded-xl text-sm group">
        <summary className="cursor-pointer text-text-secondary hover:text-white transition-colors flex items-center justify-between outline-none">
          <span>View SQL & Raw Data</span>
          <span className="text-xs bg-white/10 px-2 py-1 rounded">Debug Mode</span>
        </summary>
        <div className="mt-4 pt-4 border-t border-white/10 text-xs text-text-secondary font-mono overflow-auto max-h-60">
          <p className="text-primary-blue mb-2">{chart_config.sql_query}</p>
          <pre>{JSON.stringify(chartData.slice(0, 5), null, 2)}</pre>
          {chartData.length > 5 && <p className="mt-2 text-white/40">... and {chartData.length - 5} more rows</p>}
        </div>
      </details>
    </div>
  )
}
