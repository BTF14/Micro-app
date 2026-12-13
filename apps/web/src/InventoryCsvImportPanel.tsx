import { useState, type ChangeEvent } from "react";
import { ApiError, apiRequest } from "./auth";

const MAX_CSV_BYTES = 256 * 1024;
type Mode = "receipt" | "physical";
type Delimiter = "auto" | "," | ";";
type RowError = { row: number; field: string; code: string; message: string };
type PreviewItem = {
  row: number; sku: string; name: string | null; current_quantity: string; reserved_quantity: string;
  entered_quantity: string; delta: string; estimated_quantity: string; action: "ready" | "invalid"; errors: RowError[];
};
type Preview = {
  delimiter: "," | ";"; canonical_hash: string; can_apply: boolean;
  summary: { total_rows: number; errors: number; warnings: number };
  items: PreviewItem[]; errors: RowError[]; warnings: RowError[];
};
type ApplyResult = { id: string; status: string; mode: Mode; replayed: boolean };
type Props = {
  organizationId: string; branchId: string; warehouseId: string;
  onCancel: () => void; onImported: () => void;
};

function parseErrors(value: unknown): RowError[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is RowError => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    const candidate = item as Record<string, unknown>;
    return typeof candidate.row === "number" && typeof candidate.field === "string" &&
      typeof candidate.code === "string" && typeof candidate.message === "string";
  });
}
