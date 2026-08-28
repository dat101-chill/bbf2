import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Edges, Bounds } from '@react-three/drei';
import { mmToM } from '@/lib/viz/projection';

// One box per carton. At the scale of a single container (a few hundred
// cartons) plain meshes are fine — no need for instancing.
function Carton({ p, color, dimmed, highlighted }) {
  // Backend axes: x = length, y = width, z = height (Y-up in three.js).
  const position = [
    mmToM(p.xMm + p.dxMm / 2),
    mmToM(p.zMm + p.dzMm / 2),
    mmToM(p.yMm + p.dyMm / 2),
  ];
  const size = [mmToM(p.dxMm), mmToM(p.dzMm), mmToM(p.dyMm)];

  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        // Dimmed cartons render as flat grey (not a faded version of their
        // own colour) — otherwise a pale colour at low opacity still reads
        // as "that colour", which defeats the point of the division filter.
        color={dimmed ? '#94a3b8' : color || p.colorHex || '#94a3b8'}
        transparent={dimmed}
        opacity={dimmed ? 0.15 : 1}
      />
      {highlighted && <Edges color="black" />}
    </mesh>
  );
}

function ContainerShell({ internal }) {
  const size = [mmToM(internal.lengthMm), mmToM(internal.heightMm), mmToM(internal.widthMm)];
  return (
    <mesh position={[size[0] / 2, size[1] / 2, size[2] / 2]}>
      <boxGeometry args={size} />
      <meshBasicMaterial color="#64748b" wireframe transparent opacity={0.35} />
    </mesh>
  );
}

export default function ContainerScene3D({
  placements,
  internal,
  visibleLayer,
  className,
  getColor,
  isDimmed,
}) {
  const visible = useMemo(
    () => (visibleLayer === 'all' ? placements : placements.filter((p) => p.layer <= visibleLayer)),
    [placements, visibleLayer],
  );

  return (
    <div className={className} style={{ minHeight: 420, height: 420, width: '100%' }}>
      <Canvas
        // Remounts (and re-fits) whenever the layer filter changes, so the
        // camera always frames what's actually visible right now instead of
        // a stale fit computed for a different subset of cartons.
        key={visibleLayer}
        style={{ width: '100%', height: '100%' }}
        camera={{ position: [8, 6, 8], fov: 45 }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 10, 5]} intensity={0.8} />
        {/* The full-height container shell sits OUTSIDE Bounds: fitting the
            camera to a single short layer must not be dominated by the
            (much taller) always-full-height shell, or the cartons end up
            looking like a tiny sliver in a corner of the frame. */}
        <ContainerShell internal={internal} />
        <Bounds fit clip observe margin={1.4}>
          {visible.map((p) => (
            <Carton
              key={`${p.wallIndex}-${p.layer}-${p.column}`}
              p={p}
              color={getColor?.(p)}
              dimmed={isDimmed?.(p)}
            />
          ))}
        </Bounds>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
