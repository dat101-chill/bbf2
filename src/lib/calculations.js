import { CONTAINER_SPEC } from './seedData';

const viNumber = new Intl.NumberFormat('vi-VN');

// ===== CBM Calculations =====
export function calcCartonCbm(length, width, height) {
  return (length * width * height) / 1_000_000;
}

export function calcPartCbm(part) {
  if (!part) return 0;
  return calcCartonCbm(part.cartonLength, part.cartonWidth, part.cartonHeight) * part.cartons;
}

// ===== Container Stats =====
export function calcContainerStats(parts, container) {
  const assigned = parts.filter((p) => p.containerId === container.id);
  const totalCbm = assigned.reduce((s, p) => s + calcPartCbm(p), 0);
  const totalWeight = assigned.reduce((s, p) => s + (p.weight || 0), 0);
  const totalCartons = assigned.reduce((s, p) => s + (p.cartons || 0), 0);
  const totalQty = assigned.reduce((s, p) => s + (p.quantity || 0), 0);
  const cbmPct = container.maxCbm ? (totalCbm / container.maxCbm) * 100 : 0;
  const weightPct = container.maxWeight ? (totalWeight / container.maxWeight) * 100 : 0;
  return {
    parts: assigned,
    totalCbm,
    totalWeight,
    totalCartons,
    totalQty,
    cbmPct,
    weightPct,
    partCount: assigned.length,
  };
}

// ===== Packing Fit Calculations =====
// How many cartons fit per floor layer (90° rotation allowed)
export function calcCartonsPerLayer(cartonL, cartonW, containerL, containerW) {
  const orient1 = Math.floor(containerL / cartonL) * Math.floor(containerW / cartonW);
  const orient2 = Math.floor(containerL / cartonW) * Math.floor(containerW / cartonL);
  return Math.max(orient1, orient2);
}

// Theoretical max cartons that fit in a container
export function calcMaxCartonsFit(cartonL, cartonW, cartonH, internal) {
  const dims = internal || CONTAINER_SPEC.internal;
  const layers = Math.floor(dims.height / cartonH);
  const perLayer = calcCartonsPerLayer(cartonL, cartonW, dims.length, dims.width);
  return {
    perLayer,
    layers,
    total: perLayer * layers,
  };
}

// ===== Formatting =====
export function fmtNum(n) {
  return viNumber.format(Math.round(n || 0));
}

export function fmtDec(n, d = 2) {
  return viNumber.format(Number(n || 0).toFixed(d));
}

export function fmtKg(n) {
  return `${viNumber.format(Number(n || 0).toFixed(1))} kg`;
}

export function fmtCbm(n) {
  return `${viNumber.format(Number(n || 0).toFixed(3))} m³`;
}

// ===== Utilization color =====
export function utilColor(pct) {
  if (pct > 100) return { bg: 'bg-red-500', text: 'text-red-600', ring: 'ring-red-200' };
  if (pct >= 85) return { bg: 'bg-amber-500', text: 'text-amber-600', ring: 'ring-amber-200' };
  if (pct >= 50) return { bg: 'bg-emerald-500', text: 'text-emerald-600', ring: 'ring-emerald-200' };
  return { bg: 'bg-indigo-500', text: 'text-indigo-600', ring: 'ring-indigo-200' };
}