import { useCallback, useEffect, useRef, useState } from "react";
import { convertUsdToVes } from "@micro-app/money";
import { formatLocalizedDecimal } from "./decimal";
import { apiRequest, apiDownload } from "./auth";
import ProductForm from "./ProductForm";
import CatalogCsvImportPanel from "./CatalogCsvImportPanel";
import "./catalog.css";
import BarcodeScanner from "./BarcodeScanner";

type ExchangeRateStatus = "current" | "scheduled" | "stale" | "unavailable";

type CatalogProduct = {
  id: string;
  is_active: boolean;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  unit: string;
  quantity_mode: "integer" | "fractional";
  price_usd: string;
  cost_usd?: string;
};

type CatalogResponse = {
  items: CatalogProduct[];
  nextCursor: string | null;
  limit: number;
};

type CatalogPanelProps = {
  organizationId: string;
  exchangeRate: string | null;
  exchangeRateStatus: ExchangeRateStatus;
  exchangeRateEffectiveDate?: string | null;
  canManage: boolean;
};

function formatEffectiveDate(value?: string | null): string {
  if (!value) return "una fecha futura";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function formatUsd(value: string): string {
  try {
    return formatLocalizedDecimal(value, 14, 4, 2);
  } catch {
    return "No disponible";
  }
}

function formatVes(valueUsd: string, rate: string): string {
  try {
    return formatLocalizedDecimal(convertUsdToVes(valueUsd, rate), 16, 2, 2);
  } catch {
    return "—";
  }
}

export default function CatalogPanel({
  organizationId,
  exchangeRate,
  exchangeRateStatus,
  exchangeRateEffectiveDate,
  canManage,
}: CatalogPanelProps) {
  const [items, setItems] = useState<CatalogProduct[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [sortOrder,setSortOrder]=useState<"name"|"recent">("name");
  const sortOrderRef=useRef<"name"|"recent">("name");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CatalogProduct | null>(null);
  const requestSequence = useRef(0);

  const fetchPage = useCallback(async (cursor?: string, append = false, searchTerm = "", sortValue: "name"|"recent" = sortOrderRef.current) => {
    const requestId = ++requestSequence.current;
    if (!organizationId) {
      setItems([]);
      setNextCursor(null);
      setError("No hay una organización activa para consultar el catálogo.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    const query = new URLSearchParams({ limit: "25", sort: sortValue });
    if (cursor) query.set("cursor", cursor);
    if (searchTerm.trim()) query.set("q", searchTerm.trim());

    try {
      const result = await apiRequest<CatalogResponse>(
        `/api/orgs/${encodeURIComponent(organizationId)}/catalog?${query.toString()}`,
      );
      if (requestId !== requestSequence.current) return;
      setItems((current) => append ? [...current, ...result.items] : result.items);
      setNextCursor(result.nextCursor);
    } catch (reason) {
      if (requestId === requestSequence.current) {
        setError(reason instanceof Error ? reason.message : "No se pudo consultar el catálogo.");
      }
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    setItems([]);
    setNextCursor(null);
    void fetchPage();
    return () => { requestSequence.current += 1; };
  }, [fetchPage]);


  async function exportCatalog() {
    setExporting(true); setError("");
    try {
      const blob = await apiDownload(`/api/orgs/${encodeURIComponent(organizationId)}/catalog/export`);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = "catalogo-productos.csv";
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo exportar el catálogo.");
    } finally { setExporting(false); }
  }

  const canConvert = exchangeRateStatus === "current" && exchangeRate !== null;
  const canReadCosts = items.some((item) => item.cost_usd !== undefined);

  return (
    <section className="catalog-section" aria-labelledby="catalog-title">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">GESTIÓN DE PRODUCTOS</p>
          <h1 id="catalog-title">Catálogo</h1>
          <p className="catalog-intro">Precios base en USD. La equivalencia en bolívares solo aparece cuando hay una tasa BCV vigente y validada.</p>
        </div>
        <div className="catalog-heading-actions">
          {canManage && (
            <>
              <button className="catalog-create" type="button" onClick={() => { setShowImportPanel(false); setEditingProduct(null); setShowCreateForm(true); }}>
                Nuevo producto
              </button>
              <button className="catalog-create catalog-import-open" type="button" onClick={() => { setShowCreateForm(false); setEditingProduct(null); setShowImportPanel(true); }}>
                Importar CSV
              </button>
              <button className="catalog-create catalog-import-open" type="button" onClick={() => void exportCatalog()} disabled={exporting}>
                {exporting ? "Exportando…" : "Exportar CSV"}
              </button>
            </>
          )}
          <button className="catalog-refresh" type="button" onClick={() => void fetchPage(undefined, false, activeSearch)} disabled={loading}>
            {loading ? "Actualizando…" : "Actualizar"}
          </button>
        </div>
      </div>

      {exchangeRateStatus === "stale" && (
        <p className="catalog-rate-warning" role="status">
          La última tasa BCV está desactualizada. La conversión a VES está suspendida hasta validar una tasa vigente.
        </p>
      )}
      {exchangeRateStatus === "scheduled" && (
        <p className="catalog-rate-warning" role="status">La tasa BCV está publicada para {formatEffectiveDate(exchangeRateEffectiveDate)}, pero aún no aplica a la operación de hoy. No se muestran equivalencias en VES.</p>
      )}
      {exchangeRateStatus === "unavailable" && (
        <p className="catalog-rate-warning" role="status">
          No hay una tasa BCV validada. Se muestran los precios base en USD sin inventar conversiones.
        </p>
      )}
      {error && <p className="catalog-error" role="alert">{error}</p>}

      {canManage && showImportPanel && (
        <CatalogCsvImportPanel
          organizationId={organizationId}
          onCancel={() => setShowImportPanel(false)}
          onImported={() => {
            void fetchPage(undefined, false, activeSearch);
          }}
        />
      )}

      {canManage && (showCreateForm || editingProduct) && (
        <ProductForm
          key={editingProduct?.id ?? "new"}
          organizationId={organizationId}
          product={editingProduct ?? undefined}
          onCancel={() => { setShowCreateForm(false); setEditingProduct(null); }}
          onSaved={() => {
            setShowCreateForm(false);
            setEditingProduct(null);
            void fetchPage(undefined, false, activeSearch);
          }}
        />
      )}

      <form className="catalog-search" role="search" onSubmit={(event) => { event.preventDefault(); const term = searchText.trim(); setActiveSearch(term); void fetchPage(undefined, false, term); }}>
        <label className="catalog-search-label" htmlFor="catalog-sort-order">Ordenar productos</label>
        <select id="catalog-sort-order" aria-label="Ordenar productos" value={sortOrder} onChange={event=>{const next=event.target.value as "name"|"recent";sortOrderRef.current=next;setSortOrder(next);setItems([]);setNextCursor(null);void fetchPage(undefined,false,activeSearch,next);}}><option value="name">Alfabético (A–Z)</option><option value="recent">Más recientes</option></select>
        <label className="catalog-search-label" htmlFor="catalog-quick-search">Buscar productos</label>
        <input id="catalog-quick-search" type="search" enterKeyHint="search" maxLength={120} placeholder="Buscar por nombre, SKU o código de barras…" value={searchText} onChange={(event) => setSearchText(event.target.value)} />
        <button className="catalog-search-submit" type="submit" disabled={loading}>Buscar</button>
        <button className="catalog-search-scan" type="button" onClick={() => setScannerOpen(true)} disabled={loading}>Escanear</button>
        {activeSearch && <button className="catalog-search-clear" type="button" onClick={() => { setSearchText(""); setActiveSearch(""); void fetchPage(); }}>Limpiar</button>}
      </form>

      <div className="catalog-summary">
        <span>{items.length} {items.length === 1 ? "producto cargado" : "productos cargados"}</span>
        <span>Máximo 25 por página</span>
      </div>

      {loading && items.length === 0 ? (
        <div className="catalog-empty" role="status">Cargando catálogo…</div>
      ) : !error && items.length === 0 ? (
        <div className="catalog-empty">
          <strong>{activeSearch ? "No se encontraron productos." : "El catálogo todavía está vacío."}</strong>
          <span>{activeSearch ? "Prueba con otro nombre, SKU o código de barras." : "Cuando registres productos, aparecerán aquí con sus precios exactos."}</span>
        </div>
      ) : items.length > 0 ? (
        <>
          <div className="catalog-table-wrap">
            <table className="catalog-table">
              <thead>
                <tr>
                  <th scope="col">Producto</th>
                  <th scope="col">Precio USD</th>
                  <th scope="col">Equivalente VES</th>
                  {canReadCosts && <th scope="col">Costo USD</th>}
                  <th scope="col">Estado</th>
                  {canManage && <th scope="col">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td data-label="Producto">
                      <strong>{item.name}</strong>
                      <span className="catalog-product-meta">{item.sku}{item.barcode ? ` · ${item.barcode}` : ""}{item.unit ? ` · ${item.unit}` : ""} · {item.quantity_mode === "fractional" ? "Fraccionable" : "Unidad entera"}</span>
                    </td>
                    <td data-label="Precio USD" className="catalog-money"><span className="catalog-price-usd">US$ {formatUsd(item.price_usd)}</span></td>
                    <td data-label="Equivalente VES" className="catalog-money">
                      {canConvert ? <span className="catalog-price-ves">Bs. {formatVes(item.price_usd, exchangeRate!)}</span> : <span className="catalog-price-unavailable">Tasa BCV no validada</span>}
                    </td>
                    {canReadCosts && (
                      <td data-label="Costo USD" className="catalog-money">
                        {item.cost_usd === undefined ? "—" : `US$ ${formatUsd(item.cost_usd)}`}
                      </td>
                    )}
                    <td data-label="Estado">
                      <span className={`catalog-product-status ${item.is_active ? "active" : "inactive"}`}>
                        {item.is_active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    {canManage && (
                      <td data-label="Acciones">
                        <button
                          className="catalog-edit"
                          type="button"
                          onClick={() => { setShowCreateForm(false); setEditingProduct(item); }}
                        >
                          Editar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {nextCursor && (
            <div className="catalog-pagination">
              <button type="button" className="catalog-load-more" onClick={() => void fetchPage(nextCursor, true, activeSearch)} disabled={loading}>
                {loading ? "Cargando…" : "Cargar más productos"}
              </button>
            </div>
          )}
        </>
      ) : null}
      {scannerOpen && <BarcodeScanner onDetected={(code) => { setScannerOpen(false); setSearchText(code); setActiveSearch(code); void fetchPage(undefined, false, code); }} onClose={() => setScannerOpen(false)} />}
    </section>
  );
}
