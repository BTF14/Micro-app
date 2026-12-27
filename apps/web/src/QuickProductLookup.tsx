import { useCallback, useEffect, useRef, useState } from "react";
import { convertUsdToVes, parseNumeric } from "@micro-app/money";
import { formatLocalizedDecimal } from "./decimal";
import { apiRequest } from "./auth";
import "./catalog.css";
import BarcodeScanner from "./BarcodeScanner";

const isCoarsePointer = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);

type ExchangeRateStatus = "current" | "scheduled" | "stale" | "unavailable";
type Branch = { id: string; name: string; slug: string };
type Warehouse = { id: string; code: string; name: string; is_active: boolean };
type FxLookupState = { commercial_enabled: boolean; authorization: { id: string; rate: string; expires_at: string } | null };

export type QuickLookupProduct = {
  product_id: string;
  is_active: boolean;
  sku: string;
  barcode: string | null;
  name: string;
  unit: string;
  quantity_mode: "integer" | "fractional";
  price_usd: string;
  available_quantity: string;
};

type InventoryPage = {
  items: QuickLookupProduct[];
  nextCursor: string | null;
  limit: number;
};

type QuickProductLookupProps = {
  organizationId: string;
  exchangeRate: string | null;
  exchangeRateStatus: ExchangeRateStatus;
  exchangeRateEffectiveDate?: string | null;
  onSelect?: (product: QuickLookupProduct) => void;
  lockedBranchId?: string;
  lockedWarehouseId?: string;
  fxStateOverride?: FxLookupState | null | undefined;
  selectLabel?: string;
  resetSignal?: number;
  autoAddOnScan?: boolean;
  continuousScan?: boolean;
  onScanAdd?: (product: QuickLookupProduct) => boolean | void;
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

function formatVes(value: string, rate: string): string {
  try {
    return formatLocalizedDecimal(convertUsdToVes(value, rate), 16, 2, 2);
  } catch {
    return "No disponible";
  }
}

function isOutOfStock(value: string): boolean {
  try {
    return parseNumeric(value, 14, 3) <= 0n;
  } catch {
    return true;
  }
}

function formatAvailableQuantity(value: string, unit: string): string {
  return `${formatLocalizedDecimal(value, 14, 3, 0)} ${unit}`;
}

function formatExpiry(value: string): string {
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium", timeStyle: "short", timeZone: "America/Caracas",
  }).format(new Date(value));
}

export default function QuickProductLookup({
  organizationId,
  exchangeRate,
  exchangeRateStatus,
  exchangeRateEffectiveDate,
  onSelect,
  lockedBranchId,
  lockedWarehouseId,
  fxStateOverride,
  selectLabel = "Seleccionar",
  resetSignal = 0,
  autoAddOnScan = false,
  continuousScan = false,
  onScanAdd,
}: QuickProductLookupProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchId, setBranchId] = useState("");
  const [branchesLoaded, setBranchesLoaded] = useState(false);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [warehousesLoaded, setWarehousesLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<QuickLookupProduct[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanNotice, setScanNotice] = useState("");
  const [scanCount, setScanCount] = useState(0);
  const scanQueue = useRef<string[]>([]);
  const scanProcessing = useRef(false);
  const scanSessionVersion = useRef(0);
  const scanSessionActive = useRef(false);
  const continuousEnabled = continuousScan && autoAddOnScan;
  const continuousEnabledRef = useRef(continuousEnabled);
  continuousEnabledRef.current = continuousEnabled;
  const [fxState, setFxState] = useState<{ branchId: string; data: FxLookupState } | null>(null);
  const [fxNow, setFxNow] = useState(() => Date.now());
  const requestSequence = useRef(0);
  const onScanAddRef = useRef(onScanAdd);
  onScanAddRef.current = onScanAdd;
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceTimer = useRef<number | null>(null);
  const previousResetSignal = useRef(resetSignal);
  const skipNextQueryDebounce = useRef<string | null>(null);

  const base = `/api/orgs/${encodeURIComponent(organizationId)}`;
  const warehouseStorageKey = branchId
    ? `micro-app:quick-lookup:warehouse:${organizationId}:${branchId}`
    : "";

  useEffect(() => {
    let active = true;
    resetContinuousSession();
    setScannerOpen(false);
    setBranches([]);
    setBranchId(lockedBranchId ?? "");
    setBranchesLoaded(false);
    setWarehouses([]);
    setWarehouseId("");
    setWarehousesLoaded(false);
    setItems([]);
    setNextCursor(null);
    setHasSearched(false);
    setError("");

    if (!organizationId) {
      setBranchesLoaded(true);
      return;
    }

    if (lockedBranchId) {
      setBranches([]);
      setBranchId(lockedBranchId);
      setBranchesLoaded(true);
      return;
    }

    apiRequest<{ branches: Branch[] }>(`${base}/branches`)
      .then((result) => {
        if (!active) return;
        setBranches(result.branches);
        setBranchesLoaded(true);
        if (lockedBranchId) setBranchId(lockedBranchId);
        else if (result.branches.length === 1) setBranchId(result.branches[0]!.id);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setBranchesLoaded(true);
        setError(reason instanceof Error ? reason.message : "No se pudieron consultar las sucursales.");
      });

    return () => {
      active = false;
      requestSequence.current += 1;
    };
  }, [base, lockedBranchId, organizationId]);

  useEffect(() => {
    let active = true;
    resetContinuousSession();
    setScannerOpen(false);
    setWarehouses([]);
    setWarehouseId("");
    setWarehousesLoaded(false);
    setItems([]);
    setNextCursor(null);
    setHasSearched(false);
    setQuery("");

    if (!branchId) return;

    if (lockedBranchId && lockedWarehouseId) {
      setWarehouses([]);
      setWarehouseId(lockedWarehouseId);
      setWarehousesLoaded(true);
      return;
    }

    apiRequest<{ warehouses: Warehouse[] }>(
      `${base}/branches/${encodeURIComponent(branchId)}/warehouses`,
    )
      .then((result) => {
        if (!active) return;
        const activeWarehouses = result.warehouses.filter((warehouse) => warehouse.is_active);
        setWarehouses(activeWarehouses);
        setWarehousesLoaded(true);

        if (lockedWarehouseId) {
          setWarehouseId(activeWarehouses.some((warehouse) => warehouse.id === lockedWarehouseId) ? lockedWarehouseId : "");
        } else if (activeWarehouses.length === 1) {
          setWarehouseId(activeWarehouses[0]!.id);
        } else if (activeWarehouses.length > 1) {
          try {
            const savedWarehouseId = window.localStorage.getItem(
              `micro-app:quick-lookup:warehouse:${organizationId}:${branchId}`,
            );
            if (savedWarehouseId && activeWarehouses.some((warehouse) => warehouse.id === savedWarehouseId)) {
              setWarehouseId(savedWarehouseId);
            }
          } catch {
            // Storage may be disabled by browser privacy settings; selection remains manual.
          }
        }
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setWarehousesLoaded(true);
        setError(reason instanceof Error ? reason.message : "No se pudieron consultar los almacenes.");
      });

    return () => {
      active = false;
      requestSequence.current += 1;
    };
  }, [base, branchId, lockedBranchId, lockedWarehouseId, organizationId]);

  useEffect(() => {
    if (fxStateOverride !== undefined) {
      setFxState(branchId && fxStateOverride ? { branchId, data: fxStateOverride } : null);
      return;
    }
    if (!branchId || exchangeRateStatus === "current") {
      setFxState(null);
      return;
    }
    let active = true;
    setFxState(null);
    void apiRequest<FxLookupState>(
      `${base}/branches/${encodeURIComponent(branchId)}/fx-contingency`,
    ).then((result) => {
      if (active) setFxState(result ? { branchId, data: result } : null);
    }).catch(() => {
      if (active) setFxState(null);
    });
    return () => { active = false; };
  }, [base, branchId, exchangeRateStatus, fxStateOverride]);

  useEffect(() => {
    const expiry = fxState?.data.authorization?.expires_at;
    if (!fxState?.data.commercial_enabled || !expiry) return;
    const expiresAt = new Date(expiry).getTime();
    const remaining = expiresAt - Date.now();
    if (!Number.isFinite(expiresAt) || remaining <= 0) {
      setFxNow(Date.now());
      return;
    }
    const timer = window.setTimeout(() => setFxNow(Date.now()), remaining + 1);
    return () => window.clearTimeout(timer);
  }, [fxState]);

  useEffect(() => {
    if (warehouseStorageKey && warehouses.length > 1 && warehouseId) {
      try {
        window.localStorage.setItem(warehouseStorageKey, warehouseId);
      } catch {
        // The lookup remains usable when persistent storage is unavailable.
      }
    }
  }, [warehouseId, warehouseStorageKey, warehouses.length]);

  const resetContinuousSession = () => { scanSessionVersion.current += 1; scanQueue.current = []; scanProcessing.current = false; scanSessionActive.current = false; setScanCount(0); setScanNotice(""); };
  async function processContinuousQueue() {
    if (scanProcessing.current) return;
    scanProcessing.current = true;
    const workerVersion = scanSessionVersion.current;
    try {
      while (scanQueue.current.length > 0 && continuousEnabledRef.current && scanSessionActive.current && workerVersion === scanSessionVersion.current) {
        const code = scanQueue.current.shift()!;
        const params = new URLSearchParams({ limit: "30", active_only: "true", sort: "relevance", q: code.trim() });
        try {
          const url = base + "/branches/" + encodeURIComponent(branchId) + "/warehouses/" + encodeURIComponent(warehouseId) + "/inventory?" + params.toString();
          const result = await apiRequest<InventoryPage>(url);
          if (!scanSessionActive.current || !continuousEnabledRef.current || workerVersion !== scanSessionVersion.current) break;
          const exactTerm = code.trim().toLocaleLowerCase("en-US");
          const matches = result.items.filter((item) => item.is_active && (item.sku.toLocaleLowerCase("en-US") === exactTerm || item.barcode?.toLocaleLowerCase("en-US") === exactTerm));
          if (matches.length > 1) setScanNotice("Hay varias coincidencias exactas para este código. No se agregó ningún producto.");
          else if (matches.length === 0) setScanNotice("No hay una coincidencia exacta activa para este código. No se agregó ningún producto.");
          else {
            const product = matches[0]!;
            if (parseNumeric(product.price_usd, 14, 4) <= 0n) setScanNotice(product.name + " no tiene un precio válido (> 0). No se agregó al carrito.");
            else if (isOutOfStock(product.available_quantity)) setScanNotice(product.name + " está agotado. No se agregó al carrito.");
            else {
              const added = onScanAddRef.current?.(product);
              if (added === false) setScanNotice(product.name + " no se agregó: límite de stock alcanzado en el carrito.");
              else { setScanCount((count) => count + 1); setScanNotice(product.name + " agregado al carrito."); setQuery(""); setItems([]); setNextCursor(null); setHasSearched(false); setError(""); }
            }
          }
        } catch (reason) { if (scanSessionActive.current && workerVersion === scanSessionVersion.current) setScanNotice(reason instanceof Error ? reason.message : "No se pudo consultar el producto escaneado."); }
      }
    } finally { if (workerVersion === scanSessionVersion.current) { scanProcessing.current = false; if (scanQueue.current.length > 0 && continuousEnabledRef.current && scanSessionActive.current) void processContinuousQueue(); } }
  }
  function enqueueContinuousScan(code: string) { if (!scanSessionActive.current) scanSessionActive.current = true; scanQueue.current.push(code); setScanNotice("Procesando escaneos en orden…"); void processContinuousQueue(); }
  useEffect(() => () => { scanSessionVersion.current += 1; scanQueue.current = []; scanSessionActive.current = false; }, []);

  const search = useCallback(async (term: string, explicitScan = false) => {
    const normalizedTerm = term.trim();
    if (!branchId || !warehouseId || !normalizedTerm) return;

    const requestId = ++requestSequence.current;
    setLoading(true);
    setHasSearched(false);
    setError("");
    setItems([]);
    setNextCursor(null);

    const params = new URLSearchParams({
      limit: "30",
      active_only: "true",
      sort: "relevance",
      q: normalizedTerm,
    });

    try {
      const result = await apiRequest<InventoryPage>(
        `${base}/branches/${encodeURIComponent(branchId)}/warehouses/${encodeURIComponent(warehouseId)}/inventory?${params.toString()}`,
      );
      if (requestId !== requestSequence.current) return;
      if (explicitScan && autoAddOnScan && onScanAddRef.current) {
        const exactTerm = normalizedTerm.toLocaleLowerCase("en-US");
        const exactMatches = result.items.filter((item) => item.is_active &&
          (item.sku.toLocaleLowerCase("en-US") === exactTerm || item.barcode?.toLocaleLowerCase("en-US") === exactTerm));
        if (exactMatches.length > 1) setScanNotice("Hay varias coincidencias exactas para este código. No se agregó ningún producto.");
        else if (exactMatches.length === 1) {
          const product = exactMatches[0]!;
          if (parseNumeric(product.price_usd, 14, 4) <= 0n) setScanNotice(product.name + " no tiene un precio válido (> 0). No se agregó al carrito.");
          else if (isOutOfStock(product.available_quantity)) setScanNotice(product.name + " está agotado. No se agregó al carrito.");
          else {
            const added = onScanAddRef.current(product);
            if (added === false) {
              setScanNotice(product.name + " no se agregó: límite de stock alcanzado en el carrito.");
              setItems(result.items); setNextCursor(result.nextCursor); setHasSearched(true);
              if (!isCoarsePointer()) searchInputRef.current?.focus();
              return;
            }
            setScanNotice(product.name + " agregado al carrito.");
            requestSequence.current += 1;
            setQuery(""); setItems([]); setNextCursor(null); setHasSearched(false); setError(""); setLoading(false);
            if (!isCoarsePointer()) searchInputRef.current?.focus();
            return;
          }
        } else setScanNotice("No hay una coincidencia exacta activa para este código. No se agregó ningún producto.");
      }
      setItems(result.items);
      setNextCursor(result.nextCursor);
      setHasSearched(true);
    } catch (reason) {
      if (requestId === requestSequence.current) {
        setError(reason instanceof Error ? reason.message : "No se pudo consultar el precio y las existencias.");
      }
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [autoAddOnScan, base, branchId, warehouseId]);

  useEffect(() => {
    if (!warehouseId) return;
    const normalizedTerm = query.trim();

    if (!normalizedTerm) {
      requestSequence.current += 1;
      setItems([]);
      setNextCursor(null);
      setHasSearched(false);
      setLoading(false);
      setError("");
      return;
    }

    if (skipNextQueryDebounce.current !== null) {
      const isScannedValue = skipNextQueryDebounce.current === normalizedTerm;
      skipNextQueryDebounce.current = null;
      if (isScannedValue) return;
    }

    const timer = window.setTimeout(() => {
      debounceTimer.current = null;
      void search(normalizedTerm);
    }, 200);
    debounceTimer.current = timer;

    return () => {
      window.clearTimeout(timer);
      if (debounceTimer.current === timer) debounceTimer.current = null;
      if (skipNextQueryDebounce.current === null) requestSequence.current += 1;
    };
  }, [query, search, warehouseId]);

  const clearSearch = () => {
    setScannerOpen(false);
    resetContinuousSession();
    skipNextQueryDebounce.current = null;
    if (debounceTimer.current !== null) window.clearTimeout(debounceTimer.current);
    debounceTimer.current = null;
    requestSequence.current += 1;
    setQuery("");
    setItems([]);
    setNextCursor(null);
    setHasSearched(false);
    setError("");
    setLoading(false);
  };

  useEffect(() => {
    if (previousResetSignal.current !== resetSignal) {
      previousResetSignal.current = resetSignal;
      clearSearch();
    }
  }, [resetSignal]);
  const selectBranch = (value: string) => {
    resetContinuousSession();
    setScannerOpen(false);
    requestSequence.current += 1;
    setBranchId(value);
    setWarehouseId("");
    clearSearch();
  };

  const selectWarehouse = (value: string) => {
    resetContinuousSession();
    setScannerOpen(false);
    requestSequence.current += 1;
    setWarehouseId(value);
    clearSearch();
  };

  useEffect(() => {
    if (warehouseId) if (!isCoarsePointer()) searchInputRef.current?.focus();
  }, [warehouseId]);

  const handleScannedBarcode = (scannedCode: string) => {
    if (continuousEnabled) { enqueueContinuousScan(scannedCode); return; }
    setScannerOpen(false);
    if (debounceTimer.current !== null) window.clearTimeout(debounceTimer.current);
    debounceTimer.current = null;
    skipNextQueryDebounce.current = scannedCode.trim();
    setHasSearched(false);
    setQuery(scannedCode);
    setScanNotice("");
    void search(scannedCode, true);
    if (!isCoarsePointer()) searchInputRef.current?.focus();
  };

  const branchFx = fxState?.branchId === branchId ? fxState.data : null;
  const activeManualFx = branchFx?.commercial_enabled === true && branchFx.authorization &&
    new Date(branchFx.authorization.expires_at).getTime() > fxNow ? branchFx.authorization : null;
  const usingManualFx = exchangeRateStatus !== "current" && activeManualFx !== null;
  const effectiveRate = exchangeRateStatus === "current" && exchangeRate !== null
    ? exchangeRate
    : usingManualFx ? activeManualFx.rate : null;
  const canConvert = effectiveRate !== null;

  return (
    <section className="catalog-section quick-lookup" aria-labelledby="quick-lookup-title">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">CONSULTA DE MOSTRADOR</p>
          <h1 id="quick-lookup-title">Consultar precio</h1>
          <p className="catalog-intro">
            Busca por nombre, SKU o código de barras y consulta precio y disponibilidad en un único almacén.
          </p>
        </div>
      </div>

      {!lockedBranchId && branches.length > 1 && (
        <label className="quick-lookup-scope">
          Sucursal
          <select value={branchId} onChange={(event) => selectBranch(event.target.value)}>
            <option value="">Selecciona una sucursal</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>{branch.name}</option>
            ))}
          </select>
        </label>
      )}
      {!lockedBranchId && branches.length === 1 && (
        <p className="quick-lookup-context">Sucursal: <strong>{branches[0]!.name}</strong></p>
      )}
      {!lockedWarehouseId && branchId && warehouses.length > 1 && (
        <label className="quick-lookup-scope">
          Almacén
          <select value={warehouseId} onChange={(event) => selectWarehouse(event.target.value)}>
            <option value="">Selecciona un almacén</option>
            {warehouses.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
            ))}
          </select>
        </label>
      )}
      {!lockedWarehouseId && branchId && warehouses.length === 1 && (
        <p className="quick-lookup-context">Almacén: <strong>{warehouses[0]!.name}</strong></p>
      )}

      {error && <p className="catalog-error" role="alert">{error}</p>}
      {usingManualFx && activeManualFx && (
        <p className="quick-lookup-fx-warning" role="status" aria-live="polite">
          Conversión con tasa manual de contingencia (no oficial BCV). Válida hasta {formatExpiry(activeManualFx.expires_at)}.
        </p>
      )}
      {!branchesLoaded && <p className="quick-lookup-status" role="status">Cargando sucursales…</p>}
      {!lockedBranchId && branchesLoaded && branches.length === 0 && !error && (
        <div className="catalog-empty">
          <strong>No tienes sucursales asignadas.</strong>
          <span>Solicita acceso a una sucursal para consultar productos.</span>
        </div>
      )}
      {branchId && !warehousesLoaded && (
        <p className="quick-lookup-status" role="status">Cargando almacenes activos…</p>
      )}
      {!lockedWarehouseId && branchId && warehousesLoaded && warehouses.length === 0 && !error && (
        <div className="catalog-empty">
          <strong>Esta sucursal no tiene almacenes activos.</strong>
          <span>Solicita que habiliten un almacén.</span>
        </div>
      )}

      <form
        className="quick-lookup-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          if (debounceTimer.current !== null) window.clearTimeout(debounceTimer.current);
          debounceTimer.current = null;
          void search(query, true);
        }}
      >
        <label htmlFor="quick-product-search">Buscar producto</label>
        <div className="quick-lookup-input-row">
          <input
            id="quick-product-search"
            ref={searchInputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={120}
            placeholder="Código, SKU o nombre…"
            value={query}
            disabled={!warehouseId}
            onChange={(event) => { skipNextQueryDebounce.current = null; requestSequence.current += 1; setScanNotice(""); setHasSearched(false); setQuery(event.target.value); }}
            onKeyDown={(event) => {
              if (event.key === "Escape") clearSearch();
              if (event.key === "Enter") { event.preventDefault(); if (debounceTimer.current !== null) window.clearTimeout(debounceTimer.current); debounceTimer.current = null; void search(query, true); }
            }}
          />
          <button type="button" className="quick-lookup-scan-button" disabled={!warehouseId}
            aria-haspopup="dialog" aria-expanded={scannerOpen} onClick={() => { resetContinuousSession(); setScannerOpen(true); }}>
            Escanear
          </button>
          {query && (
            <button type="button" className="catalog-search-clear" onClick={clearSearch}>
              Limpiar
            </button>
          )}
        </div>
      </form>

      {scannerOpen && <BarcodeScanner onDetected={handleScannedBarcode} onClose={() => { setScannerOpen(false); resetContinuousSession(); }} continuous={continuousEnabled} statusMessage={scanNotice} scanCount={scanCount} />}

      {scanNotice && <p className="quick-lookup-status" role="status" aria-live="polite">{scanNotice}</p>}
      {loading && <p className="quick-lookup-status" role="status">Buscando productos…</p>}
      {!loading && hasSearched && !error && query.trim() && items.length === 0 && (
        <p className="quick-lookup-status" role="status">No se encontraron productos activos.</p>
      )}

      {items.length > 0 && (
        <div className="quick-lookup-results" aria-live="polite">
          {items.map((item) => {
            const outOfStock = isOutOfStock(item.available_quantity);
            return (
              <article className="quick-lookup-result" key={item.product_id}>
                <div className="quick-lookup-product">
                  <strong>{item.name}</strong>
                  <span>{item.sku}{item.barcode ? ` · ${item.barcode}` : ""}</span>
                </div>
                <div className="quick-lookup-prices">
                  <strong>US$ {formatUsd(item.price_usd)}</strong>
                  {canConvert ? (
                    <span>Bs. {formatVes(item.price_usd, effectiveRate!)}</span>
                  ) : (
                    <span className="catalog-price-unavailable">
                      {exchangeRateStatus === "stale"
                        ? "Tasa BCV desactualizada; conversión suspendida"
                        : exchangeRateStatus === "scheduled"
                          ? `Tasa BCV publicada para ${formatEffectiveDate(exchangeRateEffectiveDate)}; aún no aplica`
                          : "Tasa BCV no disponible; conversión suspendida"}
                    </span>
                  )}
                </div>
                <div className="quick-lookup-stock">
                  <strong className={outOfStock ? "out" : ""}>
                    {outOfStock ? `Agotado · ${formatAvailableQuantity(item.available_quantity, item.unit)}` : formatAvailableQuantity(item.available_quantity, item.unit)}
                  </strong>
                  {!outOfStock && <span>{item.quantity_mode === "fractional" ? "Fraccionable" : "Unidad entera"} · Disponible</span>}
                </div>
                {onSelect && (
                  <button type="button" className="catalog-edit" onClick={() => onSelect(item)}>
                    {selectLabel}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {nextCursor !== null && (
        <p className="quick-lookup-more">Hay más coincidencias. Afina la búsqueda para encontrar el producto.</p>
      )}
    </section>
  );
}
