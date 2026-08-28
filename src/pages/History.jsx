import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  PackagePlus, PackageMinus, ArrowLeftRight, Boxes, ClipboardList,
  FileDown, Upload, Settings, History as HistoryIcon, ChevronDown, ChevronUp,
} from 'lucide-react';

const TYPE_CONFIG = {
  order_created: { icon: PackagePlus, color: 'text-indigo-600 bg-indigo-50', label: 'Tạo đơn hàng' },
  order_updated: { icon: Settings, color: 'text-blue-600 bg-blue-50', label: 'Cập nhật đơn' },
  order_deleted: { icon: PackageMinus, color: 'text-red-600 bg-red-50', label: 'Xóa đơn hàng' },
  part_added: { icon: PackagePlus, color: 'text-emerald-600 bg-emerald-50', label: 'Thêm hàng' },
  part_updated: { icon: Settings, color: 'text-blue-600 bg-blue-50', label: 'Cập nhật hàng' },
  part_deleted: { icon: PackageMinus, color: 'text-red-600 bg-red-50', label: 'Xóa hàng' },
  part_assigned: { icon: ArrowLeftRight, color: 'text-amber-600 bg-amber-50', label: 'Phân bổ' },
  container_created: { icon: Boxes, color: 'text-indigo-600 bg-indigo-50', label: 'Thêm container' },
  container_updated: { icon: Settings, color: 'text-blue-600 bg-blue-50', label: 'Cập nhật container' },
  container_deleted: { icon: Boxes, color: 'text-red-600 bg-red-50', label: 'Xóa container' },
  rule_added: { icon: ClipboardList, color: 'text-purple-600 bg-purple-50', label: 'Thêm quy ước' },
  rule_updated: { icon: ClipboardList, color: 'text-purple-600 bg-purple-50', label: 'Sửa quy ước' },
  rule_deleted: { icon: ClipboardList, color: 'text-red-600 bg-red-50', label: 'Xóa quy ước' },
  import: { icon: Upload, color: 'text-cyan-600 bg-cyan-50', label: 'Nhập file' },
  export: { icon: FileDown, color: 'text-emerald-600 bg-emerald-50', label: 'Xuất báo cáo' },
  solve: { icon: Boxes, color: 'text-sky-600 bg-sky-50', label: 'Tính toán xếp hàng' },
};

function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

// Groups a details.parts[] (or partNames[] for auto-assign events) breakdown
// by container so the drill-down reads "which goods went into which container".
function groupPartsByContainer(details) {
  if (Array.isArray(details?.parts)) {
    const groups = new Map();
    for (const p of details.parts) {
      const key = p.containerName || p.containerId || '—';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    }
    return [...groups.entries()].map(([containerName, items]) => ({ containerName, items }));
  }
  if (Array.isArray(details?.partNames) && details.containerName) {
    return [{ containerName: details.containerName, items: details.partNames.map((partName) => ({ partName })) }];
  }
  return null;
}

function HistoryDetail({ details }) {
  const groups = groupPartsByContainer(details);
  if (!groups) return null;

  return (
    <div className="mt-2 space-y-2">
      {details.orderName && (
        <p className="text-xs text-slate-500">Đơn hàng: <span className="font-medium text-slate-700">{details.orderName}</span></p>
      )}
      {groups.map(({ containerName, items }) => (
        <div key={containerName} className="rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2">
          <p className="text-xs font-semibold text-slate-600 mb-1">{containerName} · {items.length} PART</p>
          <div className="flex flex-wrap gap-1.5">
            {items.map((it, i) => (
              <span key={i} className="text-[11px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                {it.partName}{it.cartonCount != null ? ` (${it.cartonCount} thùng)` : ''}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function HistoryItem({ h, config }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = config.icon;
  const detail = groupPartsByContainer(h.details);

  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ring-4 ring-white ${config.color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className="text-[10px]">{config.label}</Badge>
          <span className="text-xs text-slate-400">{fmtTime(h.timestamp)}</span>
        </div>
        <p className="text-sm text-slate-700 mt-1">{h.description}</p>
        {detail && (
          <>
            <button
              onClick={() => setExpanded((e) => !e)}
              className="mt-1 flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {expanded ? 'Ẩn chi tiết' : 'Xem chi tiết'}
            </button>
            {expanded && <HistoryDetail details={h.details} />}
          </>
        )}
      </div>
    </div>
  );
}

export default function History() {
  const { history } = useStore();

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lịch sử đóng hàng</h1>
        <p className="text-sm text-slate-500 mt-1">Nhật ký hoạt động phân bổ và đóng hàng</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          {history.length === 0 ? (
            <div className="text-center py-12">
              <HistoryIcon className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-sm text-slate-400">Chưa có hoạt động nào được ghi nhận.</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-[19px] top-2 bottom-2 w-px bg-slate-200" />
              <div className="space-y-0">
                {history.map((h) => {
                  const config = TYPE_CONFIG[h.type] || { icon: HistoryIcon, color: 'text-slate-600 bg-slate-50', label: h.type };
                  return <HistoryItem key={h.id} h={h} config={config} />;
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
