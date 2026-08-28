import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/api';
import { useStore } from '@/lib/store';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, PlayCircle, AlertTriangle, Download } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ContainerScene3D from '@/components/viz/ContainerScene3D';
import LayerTopView from '@/components/viz/LayerTopView';
import { groupByLayer, layerCountOf, formatPoLabel } from '@/lib/viz/projection';
import { divisionColor } from '@/lib/viz/divisionColors';

const COLOR_MODE_PART = '__part__';
const COLOR_MODE_ALL_DIVISION = '__all_division__';

export default function LoadingPlan() {
  const { containerId } = useParams();
  const navigate = useNavigate();
  const { containers, parts, divisions } = useStore();
  const { toast } = useToast();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [solving, setSolving] = useState(false);
  const [visibleLayer, setVisibleLayer] = useState('all');
  // '__part__' (default): colour by PART, as before. '__all_division__':
  // recolour every carton by its Division (HomeGoods/TJ Maxx/Marshalls...),
  // matching the client's reference diagram. A specific division code:
  // same Division colouring, but every OTHER division's cartons are dimmed
  // out so only that division's column range stands out.
  const [colorMode, setColorMode] = useState(COLOR_MODE_PART);

  const container = containers.find((c) => c.id === containerId);
  const partsById = useMemo(() => Object.fromEntries(parts.map((p) => [p.id, p])), [parts]);

  const getColor = useCallback(
    (p) => {
      if (colorMode === COLOR_MODE_PART) return p.colorHex;
      return divisionColor(partsById[p.partId]?.divisionCode);
    },
    [colorMode, partsById],
  );
  const isDimmed = useCallback(
    (p) => {
      if (colorMode === COLOR_MODE_PART || colorMode === COLOR_MODE_ALL_DIVISION) return false;
      return partsById[p.partId]?.divisionCode !== colorMode;
    },
    [colorMode, partsById],
  );

  const loadPlan = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.loading.plan(containerId);
      setPlan(data);
    } catch {
      setPlan(null);
    } finally {
      setLoading(false);
    }
  }, [containerId]);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  const handleSolve = async () => {
    setSolving(true);
    try {
      const data = await api.loading.solve(containerId);
      setPlan(data);
      toast({ title: 'Đã tính toán xếp hàng', description: `${data.placements.length} thùng đã được xếp` });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Không thể tính toán', description: err.message });
    } finally {
      setSolving(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await api.loading.exportXlsx(containerId);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `toa-do-carton-${container?.name || containerId}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Xuất Excel thất bại', description: err.message });
    }
  };

  const layers = plan ? groupByLayer(plan.placements) : [];
  const layerCount = plan ? layerCountOf(plan.placements) : 0;
  const internal = container
    ? { lengthMm: container.internal.length, widthMm: container.internal.width, heightMm: container.internal.height }
    : null;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/containers')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{container?.name || 'Container'}</h1>
            <p className="text-sm text-slate-500 mt-1">
              Sơ đồ 3D và toạ độ xếp hàng theo từng layer
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} disabled={!plan}>
            <Download className="w-4 h-4 mr-1.5" /> Xuất Excel toạ độ
          </Button>
          <Button onClick={handleSolve} disabled={solving}>
            {solving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <PlayCircle className="w-4 h-4 mr-1.5" />}
            Tính toán xếp hàng
          </Button>
        </div>
      </div>

      {loading && (
        <Card><CardContent className="py-12 text-center text-sm text-slate-400">Đang tải...</CardContent></Card>
      )}

      {!loading && !plan && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-sm text-slate-400">
            Container này chưa có kế hoạch xếp hàng. Nhấn "Tính toán xếp hàng" để bắt đầu.
          </CardContent>
        </Card>
      )}

      {!loading && plan && internal && (
        <>
          {plan.violations?.length > 0 && (
            <Card className="border-amber-200 bg-amber-50/40">
              <CardContent className="py-3 space-y-1.5">
                {plan.violations.map((v, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <AlertTriangle className={v.severity === 'error' ? 'w-3.5 h-3.5 text-red-500 mt-0.5' : 'w-3.5 h-3.5 text-amber-500 mt-0.5'} />
                    <span className={v.severity === 'error' ? 'text-red-700' : 'text-amber-700'}>{v.message}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="flex items-center gap-3 flex-wrap text-sm text-slate-500">
            <span>{plan.wallCount} wall · {plan.layerCount} layer · {plan.placements.length} thùng</span>
            <span>·</span>
            <span>{plan.cbmUsed} m³ · {plan.weightUsedKg} kg</span>
          </div>

          {/* ===== 3D view ===== */}
          <Card>
            <CardContent className="pt-4 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-slate-500">Hiển thị đến layer:</span>
                <Button size="sm" variant={visibleLayer === 'all' ? 'default' : 'outline'} onClick={() => setVisibleLayer('all')}>
                  Tất cả
                </Button>
                {Array.from({ length: layerCount }, (_, i) => i + 1).map((l) => (
                  <Button key={l} size="sm" variant={visibleLayer === l ? 'default' : 'outline'} onClick={() => setVisibleLayer(l)}>
                    {l}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-slate-500">Màu theo:</span>
                <Select value={colorMode} onValueChange={setColorMode}>
                  <SelectTrigger className="w-[220px] h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={COLOR_MODE_PART}>PART (mặc định)</SelectItem>
                    <SelectItem value={COLOR_MODE_ALL_DIVISION}>Tất cả Division</SelectItem>
                    {divisions.map((d) => (
                      <SelectItem key={d.code} value={d.code}>Chỉ {d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <ContainerScene3D
                placements={plan.placements}
                internal={internal}
                visibleLayer={visibleLayer}
                className="rounded-lg overflow-hidden border"
                getColor={getColor}
                isDimmed={isDimmed}
              />
            </CardContent>
          </Card>

          {/* ===== Per-layer top views: one panel per layer, own arrangement ===== */}
          <div>
            <h2 className="text-base font-semibold text-slate-800 mb-3">Sơ đồ từng Layer (Top View)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {layers.map(([layer, layerPlacements]) => (
                <LayerTopView
                  key={layer}
                  layer={layer}
                  placements={layerPlacements}
                  partsById={partsById}
                  getColor={getColor}
                  isDimmed={isDimmed}
                />
              ))}
            </div>
          </div>

          {/* ===== Block legend ===== */}
          <Card>
            <CardContent className="py-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Chú thích Block (PART)</p>
              <div className="flex flex-wrap gap-2">
                {plan.blocks.map((b) => (
                  <Badge key={b.partId} variant="outline" className="gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: b.colorHex }} />
                    {formatPoLabel(b.dcPrefixCode, b.masterPo)} ({b.partName}) · {b.placedCartonCount}/{b.cartonCount}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
