import { CONTAINER_SPEC } from '@/lib/seedData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Box, Info } from 'lucide-react';
import PackingRuleEditor from '@/components/PackingRuleEditor';

const specRows = [
  { section: 'Bên ngoài', rows: [
    { label: 'Dài', value: '6,060 mm' },
    { label: 'Rộng', value: '2,440 mm' },
    { label: 'Cao', value: '2,590 mm' },
  ]},
  { section: 'Bên trong', rows: [
    { label: 'Dài', value: `${CONTAINER_SPEC.internal.length.toLocaleString('vi-VN')} mm` },
    { label: 'Rộng', value: `${CONTAINER_SPEC.internal.width.toLocaleString('vi-VN')} mm` },
    { label: 'Cao', value: `${CONTAINER_SPEC.internal.height.toLocaleString('vi-VN')} mm` },
  ]},
  { section: 'Cửa mở', rows: [
    { label: 'Rộng', value: '2,343 mm' },
    { label: 'Cao', value: '2,280 mm' },
  ]},
  { section: 'Tải trọng', rows: [
    { label: 'Tải trọng tối đa', value: `${CONTAINER_SPEC.maxPayload.toLocaleString('vi-VN')} kg` },
    { label: 'Thể tích tối đa', value: `${CONTAINER_SPEC.maxCbm} m³` },
    { label: 'Tare weight', value: `${CONTAINER_SPEC.tareWeight.toLocaleString('vi-VN')} kg` },
  ]},
];

export default function PackingRules() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quy ước đóng hàng</h1>
        <p className="text-sm text-slate-500 mt-1">Thông số kỹ thuật & nguyên tắc đóng hàng container 20ft DC</p>
      </div>

      {/* Container spec */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{CONTAINER_SPEC.label}</CardTitle>
            <Badge className="bg-indigo-600">20 DC</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-200 rounded-lg overflow-hidden">
            {specRows.map((group) => (
              <div key={group.section} className="bg-white p-4 space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{group.section}</p>
                {group.rows.map((r) => (
                  <div key={r.label} className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">{r.label}</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{r.value}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Packing rules — editable */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Nguyên tắc đóng hàng</CardTitle>
            <Badge variant="secondary" className="text-xs">Có thể chỉnh sửa</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100 mb-4">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700">
              Các quy ước đang bật sẽ tự động áp dụng khi nhập đơn hàng (gán màu Block riêng cho mỗi PART) và đưa vào báo cáo xuất cho đơn vị vận chuyển. Chỉnh sửa nội dung để cập nhật quy trình mới.
            </p>
          </div>
          <PackingRuleEditor />
        </CardContent>
      </Card>

      {/* Loading direction diagram */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sơ đồ hướng chất hàng</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative h-32 rounded-lg border-2 border-slate-300 overflow-hidden bg-slate-50">
            <div className="absolute inset-0 flex items-center justify-between px-8">
              <div className="text-center">
                <div className="w-12 h-12 rounded-lg bg-indigo-600 flex items-center justify-center mb-1">
                  <ArrowRight className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs font-semibold text-slate-600">FRONT</p>
              </div>
              <div className="flex-1 mx-4 flex items-center">
                <div className="w-full h-1 bg-gradient-to-r from-indigo-600 to-slate-300 rounded-full" />
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-lg border-2 border-dashed border-slate-400 flex items-center justify-center mb-1">
                  <Box className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-xs font-semibold text-slate-600">DOOR</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Chất hàng theo hướng <strong>Front → Door</strong>. Mỗi PART là một Block riêng, có màu phân biệt, không trộn lẫn.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}