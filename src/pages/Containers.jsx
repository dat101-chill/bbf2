import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Boxes, ArrowRight } from 'lucide-react';

// Order picker only — mirrors the Orders page pattern. Each card navigates
// to its own page (/containers/:orderId) instead of sharing one page via a
// dropdown selector.
export default function Containers() {
  const { orders, containers } = useStore();
  const navigate = useNavigate();

  const ordersWithContainers = useMemo(
    () => orders.filter((o) => containers.some((c) => c.orderId === o.id)),
    [orders, containers],
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Phân bổ Container</h1>
        <p className="text-sm text-slate-500 mt-1">Chọn một đơn hàng để xem container và mức độ lấp đầy</p>
      </div>

      {ordersWithContainers.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-sm text-slate-400 space-y-3">
            <p>Chưa có đơn hàng nào được phân bổ container.</p>
            <Button variant="outline" onClick={() => navigate('/orders')}>
              Đến trang Đơn hàng <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ordersWithContainers.map((o) => {
            const count = containers.filter((c) => c.orderId === o.id).length;
            return (
              <Card
                key={o.id}
                onClick={() => navigate(`/containers/${o.id}`)}
                className="p-5 cursor-pointer transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="w-11 h-11 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  <Boxes className="w-5 h-5" />
                </div>
                <p className="font-bold text-slate-900 truncate">{o.name || o.orderNumber}</p>
                <p className="text-sm text-slate-400 mb-3">{count} container</p>
                <Button size="sm" variant="outline" className="w-full">Xem chi tiết</Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
