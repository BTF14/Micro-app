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
  delimiter: "," | ";"; canonical_hash: string; snapshot_token?: string | null; can_apply: boolean;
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
function quantity(value: string): string { return value.replace(".", ","); }
function fieldName(field: string): string {
  if (field === "sku") return "SKU";
  if (field === "quantity") return "Cantidad";
  if (field === "unit_cost_usd") return "Costo unitario USD";
  if (field === "warehouse") return "Almacén";
  return field;
}
function inventoryImportPath(organizationId: string, branchId: string, warehouseId: string, action: "preview" | "apply"): string {
  return "/api/orgs/" + encodeURIComponent(organizationId) + "/branches/" + encodeURIComponent(branchId) +
    "/warehouses/" + encodeURIComponent(warehouseId) + "/inventory/imports/" + action;
}

export default function InventoryCsvImportPanel({ organizationId, branchId, warehouseId, onCancel, onImported }: Props) {
  const [mode, setMode] = useState<Mode>("receipt");
  const [reason, setReason] = useState("");
  const [delimiter, setDelimiter] = useState<Delimiter>("auto");
  const [file, setFile] = useState<File | null>(null);
  const [csv, setCsv] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState("");
  const [serverErrors, setServerErrors] = useState<RowError[]>([]);
  const [applied, setApplied] = useState<ApplyResult | null>(null);
  const [rowFilter, setRowFilter] = useState<"all" | "errors">("all");

  function resetPreview() {
    setCsv(null); setPreview(null); setIdempotencyKey(null); setServerErrors([]); setApplied(null); setAlert(""); setRowFilter("all");
  }
  function changeFile(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null); resetPreview();
  }
  function changeMode(event: ChangeEvent<HTMLSelectElement>) {
    setMode(event.target.value as Mode); resetPreview();
  }
  function changeReason(event: ChangeEvent<HTMLInputElement>) {
    setReason(event.target.value); resetPreview();
  }
  function changeDelimiter(event: ChangeEvent<HTMLSelectElement>) {
    setDelimiter(event.target.value as Delimiter); resetPreview();
  }
  async function readCsv(): Promise<string | null> {
    if (!reason.trim()) { setAlert("Escribe el motivo antes de previsualizar."); return null; }
    if (!file) { setAlert("Selecciona un archivo CSV antes de continuar."); return null; }
    if (!file.name.toLowerCase().endsWith(".csv")) { setAlert("Selecciona un archivo con extensión .csv."); return null; }
    if (file.size > MAX_CSV_BYTES) { setAlert("El archivo supera el límite de 256 KiB."); return null; }
    try { return new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()); }
    catch { setAlert("El archivo no contiene texto UTF-8 válido. Guarda el CSV como UTF-8 e inténtalo de nuevo."); return null; }
  }
  async function handlePreview() {
    setAlert(""); setPreview(null); setIdempotencyKey(null); setServerErrors([]); setApplied(null);
    const contents = await readCsv();
    if (contents === null) return;
    setBusy(true);
    try {
      const result = await apiRequest<Preview>(inventoryImportPath(organizationId, branchId, warehouseId, "preview"), {
        method: "POST", body: JSON.stringify({ mode, reason, csv: contents, delimiter }),
      });
      setCsv(contents);
      setPreview(result);
      setIdempotencyKey("inventory-csv-" + crypto.randomUUID());
    } catch (error) {
      setAlert(error instanceof Error ? error.message : "No se pudo preparar la importación.");
      if (error instanceof ApiError) setServerErrors(parseErrors((error.data as { errors?: unknown } | undefined)?.errors));
    } finally { setBusy(false); }
  }
  async function handleApply() {
    if (!preview || !preview.can_apply || csv === null || !idempotencyKey || !reason.trim()) return;
    setAlert(""); setServerErrors([]); setBusy(true);
    try {
      const result = await apiRequest<ApplyResult>(inventoryImportPath(organizationId, branchId, warehouseId, "apply"), {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({ mode, reason, csv, delimiter: preview.delimiter, expected_hash: preview.canonical_hash, ...(preview.snapshot_token ? { snapshot_token: preview.snapshot_token } : {}) }),
      });
      setApplied(result);
      onImported();
    } catch (error) {
      setAlert(error instanceof Error ? error.message : "No se pudo aplicar la importación. Puedes intentarlo de nuevo.");
      if (error instanceof ApiError) {
        const data = error.data as { error?: string; errors?: unknown } | undefined;
        setServerErrors(parseErrors(data?.errors));
        if (data?.error === "HASH_MISMATCH" || data?.error === "COUNT_BELOW_RESERVED_STOCK" || data?.error === "COUNT_STALE") {
          setPreview(null); setIdempotencyKey(null);
        }
      }
    } finally { setBusy(false); }
  }
  const errors = [...(preview?.errors ?? []), ...serverErrors]
    .filter((item, index, all) => all.findIndex(other => other.row === item.row && other.field === item.field && other.message === item.message) === index);

  return (
    <section className="catalog-import inventory-import" aria-labelledby="inventory-import-title">
      <div className="catalog-import-heading">
        <div><p className="eyebrow">INVENTARIO</p><h2 id="inventory-import-title">Importar CSV</h2>
          <p>Previsualiza hasta 500 productos y confirma una única operación atómica para este almacén.</p></div>
        <button className="catalog-import-secondary" type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
      </div>
      <div className="catalog-import-fields">
        <label>Modo
          <select value={mode} onChange={changeMode} disabled={busy}>
            <option value="receipt">Recepción / entrada (suma al stock)</option>
            <option value="physical">Conteo físico / ajuste (fija el stock exacto)</option>
          </select>
        </label>
        <label>Motivo obligatorio
          <input required maxLength={500} value={reason} onChange={changeReason} placeholder="Ej. Recepción de proveedor / conteo mensual" disabled={busy} />
        </label>
        <label>Separador de columnas
          <select value={delimiter} onChange={changeDelimiter} disabled={busy}>
            <option value="auto">auto</option><option value=",">, (coma)</option><option value=";">; (punto y coma)</option>
          </select>
        </label>
        <label>Archivo CSV
          <input type="file" accept=".csv,text/csv" onChange={changeFile} disabled={busy} />
          <span className="catalog-import-hint">UTF-8, máximo 256 KiB y 500 filas de datos. No incluyas encabezados distintos de los indicados.</span>
        </label>
      </div>
      <p className="inventory-import-guide"><strong>Encabezados exactos para {mode === "receipt" ? "recepción" : "conteo físico"}:</strong> <code>{mode === "receipt" ? "sku,quantity,unit_cost_usd" : "sku,quantity"}</code>
        {mode === "receipt" ? " · unit_cost_usd es obligatorio (hasta 4 decimales)." : " · Encabezado opcional adicional: unit_cost_usd; puede quedar vacío o ser null."}
        {" "}Cantidad: hasta 3 decimales. Usa punto decimal con coma como separador y coma decimal con punto y coma como separador.</p>
      {alert && <p className="catalog-import-alert" role="alert">{alert}</p>}
      <div className="catalog-import-actions">
        <button className="catalog-import-primary" type="button" onClick={() => void handlePreview()} disabled={busy || !warehouseId}>
          {busy && !preview ? "Preparando…" : "Previsualizar importación"}
        </button>
      </div>
      {preview && <div className="catalog-import-preview" aria-live="polite">
        <h3>Resumen de la revisión</h3>
        <dl className="catalog-import-summary">
          <div><dt>Filas</dt><dd>{preview.summary.total_rows}</dd></div>
          <div><dt>Errores</dt><dd>{preview.summary.errors}</dd></div>
          <div><dt>Advertencias</dt><dd>{preview.summary.warnings}</dd></div>
        </dl>
        {errors.length > 0 && <div className="catalog-import-errors" role="alert"><h3>Errores por fila</h3>
          <ul>{errors.map((item, index) => <li key={item.row + "-" + item.field + "-" + index}>Fila {item.row || "—"}, {fieldName(item.field)}: {item.message}</li>)}</ul></div>}
        {preview.warnings.length > 0 && <div className="inventory-import-warnings" role="status"><strong>Advertencias</strong>
          <ul>{preview.warnings.map((item, index) => <li key={item.row + "-" + index}>Fila {item.row}, {fieldName(item.field)}: {item.message}</li>)}</ul></div>}
        <div className="catalog-import-row-filter" role="group" aria-label="Filtrar filas previsualizadas">
          <button type="button" aria-pressed={rowFilter === "all"} onClick={() => setRowFilter("all")}>Todas</button>
          <button type="button" aria-pressed={rowFilter === "errors"} onClick={() => setRowFilter("errors")}>Solo errores</button>
        </div>
        <h3>Existencias y cambios estimados</h3>
        <div className="catalog-table-wrap">
          <table className="catalog-table inventory-import-table">
            <thead><tr><th>Producto / SKU</th><th>Existencia actual</th><th>Ingresada / contada</th><th>Delta</th><th>Nuevo saldo</th><th>Estado</th></tr></thead>
            <tbody>{preview.items.filter(item => rowFilter === "all" || item.action === "invalid").map(item => <tr key={item.row}>
              <td data-label="Producto"><strong>{item.name ?? "Producto no encontrado"}</strong><span className="catalog-product-meta">{item.sku} · fila {item.row}</span></td>
              <td data-label="Existencia actual">{quantity(item.current_quantity)}</td>
              <td data-label="Ingresada / contada">{quantity(item.entered_quantity)}</td>
              <td data-label="Delta">{quantity(item.delta)}</td>
              <td data-label="Nuevo saldo">{quantity(item.estimated_quantity)}</td>
              <td data-label="Estado"><span className={item.action === "invalid" ? "catalog-product-status inactive" : "catalog-product-status active"}>{item.action === "invalid" ? "Error" : "Lista"}</span></td>
            </tr>)}</tbody>
          </table>
        </div>
        <div className="catalog-import-actions"><button className="catalog-import-primary" type="button" onClick={() => void handleApply()}
          disabled={busy || !preview.can_apply || errors.length > 0}>
          {busy && preview ? "Aplicando…" : "Confirmar importación"}
        </button></div>
      </div>}
      {applied && <p className="catalog-import-success" role="status">
        {applied.mode === "receipt" ? "Recepción registrada." : "Conteo físico confirmado."} {applied.replayed ? "La operación ya estaba registrada; no se duplicaron movimientos." : "Las existencias se actualizaron correctamente."}
      </p>}
    </section>
  );
}
