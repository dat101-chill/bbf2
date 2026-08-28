import { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { calcPartCbm, calcContainerStats, fmtDec, fmtNum } from '@/lib/calculations';
import StatCard from '@/components/StatCard';
import UtilizationBar from '@/components/UtilizationBar';
import { Package, Boxes, Layers, AlertCircle, Container as ContainerIcon, Weight, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
  const { orders, parts, containers } = useStore();

  const stats = useMemo(() => {
    const totalCbm = parts.reduce((s, p) => s + calcPartCbm(p), 0);
    const totalWeight = parts.reduce((s, p) => s + (p.weight || 0), 0);
    const totalCartons = parts.reduce((s, p) => s + (p.cartons || 0), 0);
    const allocated = parts.filter((p) => p.containerId);
    const unallocated = parts.filter((p) => !p.containerId);
    return {
      totalCbm,
      totalWeight,
      totalCartons,
      allocatedCount: allocated.length,
      unallocatedCount: unallocated.length,
      unallocatedCbm: unallocated.reduce((s, p) => s + calcPartCbm(p), 0),
    };
  }, [parts]);

  const containerStats = useMemo(
    () => containers.map((c) => ({ container: c, ...calcContainerStats(parts, c) })),
    [containers, parts]
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tổng quan</h1>
        <p className="text-sm text-slate-500 mt-1">Quản lý và phân bổ đóng hàng vào container 20ft DC</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Đơn hàng" value={fmtNum(orders.length)} accent="indigo" />
        <StatCard icon={Layers} label="Tổng PART" value={fmtNum(parts.length)} sub={`${fmtDec(stats.totalCartons, 0)} thùng`} accent="emerald" />
        <StatCard icon={Boxes} label="Đã phân bổ" value={fmtNum(stats.allocatedCount)} sub={`${parts.length - stats.allocatedCount} chưa phân bổ`} accent="emerald" />
        <StatCard icon={AlertCircle} label="Chưa phân bổ" value={fmtNum(stats.unallocatedCount)} sub={`${fmtDec(stats.unallocatedCbm, 2)} m³ chờ xếp`} accent={stats.unallocatedCount > 0 ? 'amber' : 'slate'} />
      </div>

      {/* Total volume & weight summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Ruler className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Tổng thể tích</p>
              <p className="text-xl font-bold text-slate-900">{fmtDec(stats.totalCbm, 2)} <span className="text-sm font-normal text-slate-400">m³</span></p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
              <Weight className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Tổng trọng lượng</p>
              <p className="text-xl font-bold text-slate-900">{fmtNum(stats.totalWeight)} <span className="text-sm font-normal text-slate-400">kg</span></p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
              <ContainerIcon className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Số container</p>
              <p className="text-xl font-bold text-slate-900">{containers.length} <span className="text-sm font-normal text-slate-400">× 20 DC</span></p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Container utilization */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Tình trạng phân bổ Container</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {containerStats.length === 0 && <p className="text-sm text-slate-400">Chưa có container nào.</p>}
            {containerStats.map(({ container, ...st }) => (
              <Link
                key={container.id}
                to="/containers"
                className="block p-4 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 group-hover:text-indigo-700">{container.name}</span>
                    <Badge variant="secondary" className="text-xs">{container.type}</Badge>
                  </div>
                  <span className="text-xs text-slate-400">{st.partCount} PART</span>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <UtilizationBar percent={st.cbmPct} label="CBM" sublabel={`${fmtDec(st.totalCbm, 2)} / ${container.maxCbm} m³`} />
                  <UtilizationBar percent={st.weightPct} label="Trọng lượng" sublabel={`${fmtNum(st.totalWeight)} / ${fmtNum(container.maxWeight)} kg`} />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Unallocated parts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Hàng chưa phân bổ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {parts.filter((p) => !p.containerId).length === 0 && (
              <p className="text-sm text-slate-400">Tất cả hàng đã được phân bổ.</p>
            )}
            {parts.filter((p) => !p.containerId).map((p) => {
              const order = orders.find((o) => o.id === p.orderId);
              return (
                <div key={p.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{order?.orderNumber} · {p.partName}</p>
                      <p className="text-[11px] text-slate-400">{p.productCode}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">{fmtDec(calcPartCbm(p), 2)} m³</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}