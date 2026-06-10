export type FieldType = "text" | "number" | "date" | "select" | "rating";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: string[]; // 只有 select 用得到
}