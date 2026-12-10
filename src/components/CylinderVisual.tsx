import type {CylinderSizeId, MaterialId} from '../types/lab';

interface CylinderVisualProps {
  materialId: MaterialId;
  sizeId: CylinderSizeId;
  scale?: number;
  className?: string;
}

const PIXEL_DIMENSIONS: Record<CylinderSizeId, {width: number; height: number}> = {
  petit: {width: 34, height: 48},
  moyen: {width: 41, height: 66},
  grand: {width: 45, height: 84},
};

export function CylinderVisual({
  materialId,
  sizeId,
  scale = 1,
  className = '',
}: CylinderVisualProps) {
  const base = PIXEL_DIMENSIONS[sizeId];
  const width = Math.round(base.width * scale);
  const height = Math.round(base.height * scale);

  // Perspective ellipse vertical radius
  const rx = width / 2 - 1;
  const ry = Math.max(4, Math.round(width * 0.16));
  const topCy = ry + 1;
  const bottomCy = height - ry - 1;
  const bodyHeight = bottomCy - topCy;
  const uid = `${materialId}-${sizeId}-${Math.round(scale * 100)}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`overflow-visible select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        {materialId === 'bois' && (
          <>
            <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9A683B" />
              <stop offset="28%" stopColor="#D4A373" />
              <stop offset="55%" stopColor="#C28B56" />
              <stop offset="85%" stopColor="#8B5A2B" />
              <stop offset="100%" stopColor="#70441D" />
            </linearGradient>
            <linearGradient id={`top-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E3BA8D" />
              <stop offset="100%" stopColor="#B8824E" />
            </linearGradient>
          </>
        )}

        {materialId === 'pvc' && (
          <>
            <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="28%" stopColor="#64748B" />
              <stop offset="50%" stopColor="#526277" />
              <stop offset="84%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id={`top-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7C8BA1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </>
        )}

        {materialId === 'aluminium' && (
          <>
            <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="22%" stopColor="#F1F5F9" />
              <stop offset="38%" stopColor="#FFFFFF" />
              <stop offset="62%" stopColor="#CBD5E1" />
              <stop offset="88%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id={`top-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </>
        )}

        {materialId === 'cuivre' && (
          <>
            <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C2D12" />
              <stop offset="24%" stopColor="#EA8C55" />
              <stop offset="38%" stopColor="#FDBA8C" />
              <stop offset="65%" stopColor="#C2592B" />
              <stop offset="88%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#6B210B" />
            </linearGradient>
            <linearGradient id={`top-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8B48A" />
              <stop offset="100%" stopColor="#B44D23" />
            </linearGradient>
          </>
        )}

        <clipPath id={`clip-${uid}`}>
          <path
            d={`M 1 ${topCy} L 1 ${bottomCy} A ${rx} ${ry} 0 0 0 ${width - 1} ${bottomCy} L ${width - 1} ${topCy} Z`}
          />
        </clipPath>
      </defs>

      {/* Soft contact shadow */}
      <ellipse
        cx={width / 2}
        cy={bottomCy + 1}
        rx={rx}
        ry={ry}
        fill="rgba(15, 23, 42, 0.16)"
      />

      {/* Cylinder lateral wall */}
      <path
        d={`M 1 ${topCy} L 1 ${bottomCy} A ${rx} ${ry} 0 0 0 ${width - 1} ${bottomCy} L ${width - 1} ${topCy} Z`}
        fill={`url(#body-${uid})`}
        stroke={
          materialId === 'bois'
            ? '#6D431E'
            : materialId === 'pvc'
              ? '#1E293B'
              : materialId === 'aluminium'
                ? '#64748B'
                : '#7C2D12'
        }
        strokeWidth="0.9"
      />

      {/* Material surface grain / machining lines */}
      <g clipPath={`url(#clip-${uid})`} opacity="0.28">
        {materialId === 'bois' && (
          <>
            <path
              d={`M ${width * 0.25} ${topCy} Q ${width * 0.22} ${height * 0.5} ${width * 0.27} ${bottomCy}`}
              stroke="#5C3412"
              strokeWidth="1"
              fill="none"
            />
            <path
              d={`M ${width * 0.48} ${topCy} Q ${width * 0.54} ${height * 0.52} ${width * 0.46} ${bottomCy}`}
              stroke="#5C3412"
              strokeWidth="0.9"
              fill="none"
            />
            <path
              d={`M ${width * 0.72} ${topCy} Q ${width * 0.68} ${height * 0.48} ${width * 0.74} ${bottomCy}`}
              stroke="#5C3412"
              strokeWidth="1.1"
              fill="none"
            />
          </>
        )}
        {(materialId === 'aluminium' || materialId === 'cuivre') && (
          <>
            <line
              x1="1"
              y1={topCy + bodyHeight * 0.25}
              x2={width - 1}
              y2={topCy + bodyHeight * 0.25}
              stroke="#FFFFFF"
              strokeWidth="0.6"
            />
            <line
              x1="1"
              y1={topCy + bodyHeight * 0.68}
              x2={width - 1}
              y2={topCy + bodyHeight * 0.68}
              stroke="#0F172A"
              strokeWidth="0.4"
            />
          </>
        )}
      </g>

      {/* Top circular face */}
      <ellipse
        cx={width / 2}
        cy={topCy}
        rx={rx}
        ry={ry}
        fill={`url(#top-${uid})`}
        stroke={
          materialId === 'bois'
            ? '#6D431E'
            : materialId === 'pvc'
              ? '#1E293B'
              : materialId === 'aluminium'
                ? '#64748B'
                : '#7C2D12'
        }
        strokeWidth="0.9"
      />

      {/* Concentric wood growth ring hint on top face */}
      {materialId === 'bois' && (
        <ellipse
          cx={width / 2}
          cy={topCy}
          rx={rx * 0.55}
          ry={ry * 0.55}
          fill="none"
          stroke="#7C4A21"
          strokeWidth="0.7"
          opacity="0.45"
        />
      )}
    </svg>
  );
}
