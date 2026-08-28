import { useEffect, useState } from 'react';
import { api } from '@/api';
import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

// Fetches which container TYPE best fits an order's still-unassigned parts,
// computed server-side by actually running the wall-based solver against
// every container type (not just a CBM/weight estimate — see
// LoadingService.recommendContainer). `refreshKey` lets the caller force a
// re-fetch (e.g. after a container was just created/assigned, changing what
// "still unassigned" means) without changing orderId itself.
export function useContainerRecommendation(orderId, refreshKey) {
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!orderId) {
      setRecommendation(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    api.loading
      .recommendContainer(orderId)
      .then((r) => {
        if (!cancelled) setRecommendation(r);
      })
      .catch((err) => {
        // ORDER_HAS_NO_PARTS just means there's nothing to recommend yet —
        // any other error is swallowed too since this is a best-effort
        // suggestion, not a blocking step in the allocation flow.
        if (!cancelled) setRecommendation(null);
        void err;
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, refreshKey]);

  return { recommendation, loading };
}

export default function ContainerRecommendationBanner({ recommendation, loading, containerTypes }) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-400 px-0.5">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Đang tính container phù hợp nhất...
      </div>
    );
  }
  if (!recommendation?.recommendedContainerTypeId) return null;

  const recommended = containerTypes.find((t) => t.id === recommendation.recommendedContainerTypeId);
  if (!recommended) return null;

  if (recommendation.fullyFits) {
    return (
      <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200">
        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
        <p className="text-xs text-emerald-700">
          Đề xuất: <strong>{recommended.label}</strong> — xếp vừa đủ {recommendation.cartonCount} thùng.
        </p>
      </div>
    );
  }

  const best = recommendation.candidates.find(
    (c) => c.containerTypeId === recommendation.recommendedContainerTypeId,
  );
  return (
    <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      <p className="text-xs text-amber-700">
        Không loại container nào chứa hết {recommendation.cartonCount} thùng trong một container.
        Đề xuất dùng <strong>{recommended.label}</strong> trước (xếp được {best?.placedCartonCount ?? 0}/
        {recommendation.cartonCount} thùng) — phần còn lại sẽ cần thêm container khác.
      </p>
    </div>
  );
}
