import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { fmtRow, fmtColumn, formatPoLabel } from '@/lib/viz/projection';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
const CELL_WIDTH_PX = 72;
const CELL_HEIGHT_PX = 48;

// Grid layout matches the Excel export exactly (see excel.exporter.ts ->
// writeVisualLayerGrids): columns = walls (FRONT -> DOOR, left to right,
// same order the solver assigns wallIndex), rows = position across the
// container's width. Every cell is the same fixed size regardless of the
// carton's real dimensions -- that's what keeps every label readable, the
// same trade-off the Excel sheet makes. Zoom is for the cases where the
// wall count still makes cells too small to read comfortably on screen.
export default function LayerTopView({ layer, placements, partsById, getColor, isDimmed }) {
  const [zoom, setZoom] = useState(1);

  const byWall = new Map();
  for (const p of placements) {
    if (!byWall.has(p.wallIndex)) byWall.set(p.wallIndex, []);
    byWall.get(p.wallIndex).push(p);
  }
  const wallIndexes = [...byWall.keys()].sort((a, b) => a - b);
  let maxRows = 0;
  for (const wall of wallIndexes) {
    byWall.get(wall).sort((a, b) => a.column - b.column);
    maxRows = Math.max(maxRows, byWall.get(wall).length);
  }

  return (
    <div className="border rounded-lg p-3 bg-white">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-slate-700">Layer {String(layer).padStart(2, '0')}</span>
        <div className="flex items-center gap-1">
          <span className="text-xs text-slate-400 mr-2">{placements.length} thùng</span>
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)))}
            disabled={zoom <= MIN_ZOOM}
            title="Thu nhỏ"
          >
            <ZoomOut className="w-3 h-3" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)))}
            disabled={zoom >= MAX_ZOOM}
            title="Phóng to"
          >
            <ZoomIn className="w-3 h-3" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            title="Đặt lại zoom"
          >
            <RotateCcw className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="overflow-auto border rounded" style={{ maxHeight: 420 }}>
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            // Reserve the scaled footprint so the scrollbar/track sizes to
            // what's actually visible instead of clipping at 100%.
            width: (wallIndexes.length + 1) * CELL_WIDTH_PX * zoom,
            height: (maxRows + 1) * CELL_HEIGHT_PX * zoom,
          }}
        >
          <table
            className="border-collapse text-[11px]"
            style={{ width: (wallIndexes.length + 1) * CELL_WIDTH_PX }}
          >
            <thead>
              <tr>
                <th
                  className="border bg-slate-100 text-slate-500 font-semibold sticky left-0"
                  style={{ width: CELL_WIDTH_PX, height: CELL_HEIGHT_PX }}
                >
                  Vị trí
                </th>
                {wallIndexes.map((wall) => (
                  <th
                    key={wall}
                    className="border bg-slate-100 text-slate-600 font-semibold"
                    style={{ width: CELL_WIDTH_PX, height: CELL_HEIGHT_PX }}
                  >
                    {fmtRow(wall)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: maxRows }, (_, r) => (
                <tr key={r}>
                  <td
                    className="border bg-slate-50 text-slate-400 italic text-center sticky left-0"
                    style={{ width: CELL_WIDTH_PX, height: CELL_HEIGHT_PX }}
                  >
                    {fmtColumn(r + 1)}
                  </td>
                  {wallIndexes.map((wall) => {
                    const p = byWall.get(wall)[r];
                    if (!p) return <td key={wall} className="border" style={{ width: CELL_WIDTH_PX, height: CELL_HEIGHT_PX }} />;

                    const part = partsById?.[p.partId];
                    const dimmed = isDimmed?.(p);
                    // Dimmed cells render flat grey, not a faded version of
                    // their own colour — otherwise a pale colour at low
                    // opacity still reads as "that colour", defeating the
                    // point of the division filter.
                    const fill = dimmed ? '#e2e8f0' : getColor?.(p) || p.colorHex || '#94a3b8';

                    return (
                      <td
                        key={wall}
                        className="border text-center font-medium leading-tight px-1"
                        style={{
                          width: CELL_WIDTH_PX,
                          height: CELL_HEIGHT_PX,
                          background: fill,
                          color: '#1e293b',
                        }}
                        title={part?.partName}
                      >
                        {formatPoLabel(part?.dcPrefix, part?.masterPo)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
