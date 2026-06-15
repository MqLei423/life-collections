export type FieldType = "text" | "number" | "date" | "select" | "rating" | "location";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
}

// The shape stored in an entry's JSONB for a location field
export interface LocationValue {
  label: string;
  lat: number;
  lng: number;
}