export type ChartType = "bar" | "line" | "pie" | "scatter" | "kpi" | "horizontal_bar" | "stacked_bar";

export interface ChartConfig {
  sql_query: string;
  chart_type: ChartType;
  x_axis?: string;
  y_axis?: string | string[]; // Can be multiple for stacked or multi-line
  filters?: string;
  title: string;
}

export interface DashboardResponse {
  chart_config: ChartConfig;
  data: Record<string, string | number>[];
  error?: string;
}

export interface SchemaColumn {
  name: string;
  type: string;
}

export interface UploadResponse {
  message: string;
  schema: SchemaColumn[];
  error?: string;
}
