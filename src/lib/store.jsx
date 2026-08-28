import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/api';
import { useAuth } from '@/lib/AuthContext';

const StoreContext = createContext(null);

function toParts(rawParts) {
  return rawParts.map((p) => ({
    id: p.id,
    orderId: p.orderId,
    partName: p.partName,
    productCode: p.productCode || '',
    masterPo: p.masterPo,
    dcPrefix: p.dcPrefix?.code || '',
    poNumber: '', // not modeled on the backend (kept only for old form compatibility)
    divisionCode: p.division?.code || '',
    quantity: p.quantityPcs,
    weight: Number(p.totalWeightKg),
    cartons: p.cartonCount,
    cartonLength: p.cartonLengthMm / 10,
    cartonWidth: p.cartonWidthMm / 10,
    cartonHeight: p.cartonHeightMm / 10,
    containerId: p.containerId,
    color: p.colorHex,
  }));
}

function toContainers(rawContainers) {
  return rawContainers.map((c) => ({
    id: c.id,
    orderId: c.orderId,
    name: c.name,
    type: c.containerType?.code,
    maxCbm: Number(c.maxCbmOverride ?? c.containerType?.maxCbm ?? 0),
    maxWeight: Number(c.maxPayloadKgOverride ?? c.containerType?.maxPayloadKg ?? 0),
    internal: {
      length: c.containerType?.internalLengthMm,
      width: c.containerType?.internalWidthMm,
      height: c.containerType?.internalHeightMm,
    },
  }));
}

function toRules(rawRules) {
  return rawRules.map((r) => ({
    id: r.id,
    icon: r.icon,
    text: r.text,
    category: r.category,
    active: r.active,
    isSystem: r.isSystem,
  }));
}

export function StoreProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [parts, setParts] = useState([]);
  const [containers, setContainers] = useState([]);
  const [packingRules, setPackingRules] = useState([]);
  const [history, setHistory] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [containerTypes, setContainerTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentOrderId, setCurrentOrderIdState] = useState(
    () => localStorage.getItem('currentOrderId') || null,
  );

  const setCurrentOrderId = useCallback((id) => {
    setCurrentOrderIdState(id);
    if (id) localStorage.setItem('currentOrderId', id);
    else localStorage.removeItem('currentOrderId');
  }, []);

  const refetchOrders = useCallback(() => api.orders.list().then(setOrders), []);
  const refetchParts = useCallback(() => api.parts.list().then((d) => setParts(toParts(d))), []);
  const refetchContainers = useCallback(
    () => api.containers.list().then((d) => setContainers(toContainers(d))),
    [],
  );
  const refetchRules = useCallback(
    () => api.packingRules.list().then((d) => setPackingRules(toRules(d))),
    [],
  );
  const refetchHistory = useCallback(
    () => api.history.list({ pageSize: 200 }).then((res) => setHistory(res.items)),
    [],
  );

  const { isAuthenticated, isBootstrapping } = useAuth();

  useEffect(() => {
    // Data lives behind auth — wait until login/bootstrap resolves, and
    // (re)load whenever auth flips from logged-out to logged-in.
    if (isBootstrapping || !isAuthenticated) return;
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const [divs, types] = await Promise.all([api.divisions.list(), api.containerTypes.list()]);
        if (cancelled) return;
        setDivisions(divs);
        setContainerTypes(types);
        await Promise.all([
          refetchOrders(),
          refetchParts(),
          refetchContainers(),
          refetchRules(),
          refetchHistory(),
        ]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, isBootstrapping]);

  function resolveDivisionAndPrefix(divisionCode, dcPrefixCode) {
    const division = divisions.find((d) => d.code === String(divisionCode || '').trim().toUpperCase());
    if (!division) throw new Error(`Division "${divisionCode}" không tồn tại`);
    const wantedPrefix = String(dcPrefixCode || '').trim().padStart(2, '0');
    const prefix = (division.dcPrefixes || []).find((p) => p.code === wantedPrefix);
    if (!prefix) throw new Error(`DC Prefix "${dcPrefixCode}" không thuộc Division "${divisionCode}"`);
    return { divisionId: division.id, dcPrefixId: prefix.id };
  }

  function resolveContainerTypeId(typeLabel) {
    const norm = String(typeLabel || '').replace(/\s+/g, '').toUpperCase();
    const type = containerTypes.find((t) => t.code === norm);
    if (!type) throw new Error(`Không tìm thấy loại container "${typeLabel}"`);
    return type.id;
  }

  // ---- Orders ----
  const addOrder = useCallback(
    async (data) => {
      const order = await api.orders.create({
        orderNumber: data.orderNumber,
        name: data.name || undefined,
        division: data.division,
        destination: data.destination || 'USA',
      });
      await Promise.all([refetchOrders(), refetchHistory()]);
      return order;
    },
    [refetchOrders, refetchHistory],
  );

  const updateOrder = useCallback(
    async (id, data) => {
      await api.orders.update(id, data);
      await Promise.all([refetchOrders(), refetchHistory()]);
    },
    [refetchOrders, refetchHistory],
  );

  const renameOrder = useCallback((id, name) => updateOrder(id, { name }), [updateOrder]);

  const deleteOrder = useCallback(
    async (id) => {
      await api.orders.remove(id);
      await Promise.all([refetchOrders(), refetchParts(), refetchHistory()]);
    },
    [refetchOrders, refetchParts, refetchHistory],
  );

  // ---- Parts ----
  function toCreatePartBody(data) {
    const { divisionId, dcPrefixId } = resolveDivisionAndPrefix(data.divisionCode, data.dcPrefix);
    return {
      orderId: data.orderId,
      partName: data.partName,
      productCode: data.productCode || undefined,
      divisionId,
      dcPrefixId,
      masterPo: data.masterPo,
      quantityPcs: +data.quantity || 0,
      totalWeightKg: +data.weight || 0,
      cartonCount: +data.cartons || 0,
      cartonLengthMm: Math.round((+data.cartonLength || 0) * 10),
      cartonWidthMm: Math.round((+data.cartonWidth || 0) * 10),
      cartonHeightMm: Math.round((+data.cartonHeight || 0) * 10),
    };
  }

  const addPart = useCallback(
    async (data) => {
      await api.parts.create(toCreatePartBody(data));
      await Promise.all([refetchParts(), refetchHistory()]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [divisions, refetchParts, refetchHistory],
  );

  // A container's load plan (wall/layer layout) is a stored snapshot from
  // the last solve(), not a live view of its parts — it goes stale the
  // instant part membership or quantity changes. Re-solving here means the
  // container page always reflects the latest data without the user having
  // to remember to hit "Tính toán xếp hàng" again on a separate page.
  const resolveContainers = useCallback(async (containerIds) => {
    const ids = [...new Set(containerIds.filter(Boolean))];
    await Promise.all(ids.map((id) => api.loading.solve(id).catch(() => {})));
  }, []);

  const updatePart = useCallback(
    async (id, data) => {
      const previous = parts.find((p) => p.id === id);
      await api.parts.update(id, toCreatePartBody(data));
      await resolveContainers([previous?.containerId, data.containerId]);
      await Promise.all([refetchParts(), refetchContainers(), refetchHistory()]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [divisions, parts, resolveContainers, refetchParts, refetchContainers, refetchHistory],
  );

  const deletePart = useCallback(
    async (id) => {
      const previous = parts.find((p) => p.id === id);
      await api.parts.remove(id);
      await resolveContainers([previous?.containerId]);
      await Promise.all([refetchParts(), refetchContainers(), refetchHistory()]);
    },
    [parts, resolveContainers, refetchParts, refetchContainers, refetchHistory],
  );

  const assignPart = useCallback(
    async (partId, containerId) => {
      const previous = parts.find((p) => p.id === partId);
      await api.parts.assign(partId, containerId || null);
      await resolveContainers([previous?.containerId, containerId]);
      await Promise.all([refetchParts(), refetchContainers(), refetchHistory()]);
    },
    [parts, resolveContainers, refetchParts, refetchContainers, refetchHistory],
  );

  // ---- Containers ----
  // Each order gets its own containers — the caller (the allocation wizard,
  // or the "add another container" flow on the scoped Containers page)
  // always knows both the orderId and the real containerTypeId.
  const createContainerForOrder = useCallback(
    async (orderId, { containerTypeId, name, maxCbm, maxWeight }) => {
      const container = await api.containers.create({
        orderId,
        containerTypeId,
        name,
        maxCbmOverride: maxCbm || undefined,
        maxPayloadKgOverride: maxWeight || undefined,
      });
      await Promise.all([refetchContainers(), refetchHistory()]);
      return container;
    },
    [refetchContainers, refetchHistory],
  );

  // Fills the container with as many of the order's unassigned parts as fit
  // (server-side prefix-fill, see LoadingService.autoAssign), then computes
  // the physical load plan for it.
  const autoAssignContainer = useCallback(
    async (containerId) => {
      const assignResult = await api.loading.autoAssign(containerId);
      const plan = await api.loading.solve(containerId);
      await Promise.all([refetchParts(), refetchContainers(), refetchOrders(), refetchHistory()]);
      return { ...assignResult, violations: plan.violations };
    },
    [refetchParts, refetchContainers, refetchOrders, refetchHistory],
  );

  const updateContainer = useCallback(
    async (id, data) => {
      const body = { name: data.name, maxCbmOverride: data.maxCbm, maxPayloadKgOverride: data.maxWeight };
      if (data.type) body.containerTypeId = resolveContainerTypeId(data.type);
      await api.containers.update(id, body);
      await Promise.all([refetchContainers(), refetchHistory()]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [containerTypes, refetchContainers, refetchHistory],
  );

  const deleteContainer = useCallback(
    async (id) => {
      await api.containers.remove(id);
      await Promise.all([refetchContainers(), refetchParts(), refetchHistory()]);
    },
    [refetchContainers, refetchParts, refetchHistory],
  );

  // ---- Packing Rules ----
  const addRule = useCallback(
    async (data) => {
      await api.packingRules.create(data);
      await Promise.all([refetchRules(), refetchHistory()]);
    },
    [refetchRules, refetchHistory],
  );

  const updateRule = useCallback(
    async (id, data) => {
      await api.packingRules.update(id, data);
      await refetchRules();
    },
    [refetchRules],
  );

  const deleteRule = useCallback(
    async (id) => {
      await api.packingRules.remove(id);
      await Promise.all([refetchRules(), refetchHistory()]);
    },
    [refetchRules, refetchHistory],
  );

  const activeRules = packingRules.filter((r) => r.active !== false);

  // ---- Export logging ----
  // No generic "log a client action" endpoint on the backend yet; this only
  // refreshes the history list (server-side actions log themselves).
  const logExport = useCallback(() => {
    refetchHistory();
  }, [refetchHistory]);

  // ---- Reset (dev convenience only — no destructive reset endpoint exists;
  // this just re-pulls current data from the database) ----
  const resetData = useCallback(async () => {
    await Promise.all([refetchOrders(), refetchParts(), refetchContainers(), refetchRules(), refetchHistory()]);
  }, [refetchOrders, refetchParts, refetchContainers, refetchRules, refetchHistory]);

  const value = {
    orders,
    parts,
    containers,
    packingRules,
    history,
    containerTypes,
    divisions,
    activeRules,
    isLoading,
    currentOrderId,
    setCurrentOrderId,
    addOrder,
    updateOrder,
    renameOrder,
    deleteOrder,
    addPart,
    updatePart,
    deletePart,
    assignPart,
    createContainerForOrder,
    autoAssignContainer,
    updateContainer,
    deleteContainer,
    addRule,
    updateRule,
    deleteRule,
    logExport,
    resetData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
