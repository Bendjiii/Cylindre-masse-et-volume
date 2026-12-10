import {useEffect, useState} from 'react';
import {CYLINDER_SIZES, SIZE_ORDER, formatFrenchNumber} from '../data/cylinders';
import type {CylinderSizeId} from '../types/lab';

interface CylinderVolumeFormulaProps {
  activeSizeId?: CylinderSizeId | null;
}

export function CylinderVolumeFormula({
  activeSizeId,
}: CylinderVolumeFormulaProps) {
  const [selectedSize, setSelectedSize] = useState<CylinderSizeId>('moyen');

  useEffect(() => {
    if (activeSizeId) {
      setSelectedSize(activeSizeId);
    }
  }, [activeSizeId]);

  const sizeMeta = CYLINDER_SIZES[selectedSize];
  const radiusCm = Number((sizeMeta.diameterCm / 2).toFixed(2));

  return (
    <section
      id="formule-volume"
      aria-label="Calcul mathématique du volume d’un cylindre et aide à la conversion"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Calcul du volume par la formule mathématique
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Calculez vous-même le volume à partir des longueurs du cylindre pour le comparer à la mesure sur l’éprouvette graduée.
          </p>
        </div>
        <div className="font-mono text-base font-semibold text-sky-800 whitespace-nowrap">
          V = π × h × r²
        </div>
      </div>

      {/* 3-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-start">
        {/* Column 1: Labeled Cylinder Geometry Diagram */}
        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 bg-slate-50/70 border border-slate-200/80 rounded-lg p-4">
          <svg
            width="178"
            height="182"
            viewBox="0 0 178 182"
            className="shrink-0 select-none overflow-visible"
            role="img"
            aria-label="Schéma d’un cylindre indiquant le diamètre D, le rayon r et la hauteur h"
          >
            <defs>
              <linearGradient id="schema-cyl-body" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#CBD5E1" />
                <stop offset="30%" stopColor="#F8FAFC" />
                <stop offset="70%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="schema-cyl-top" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </linearGradient>
            </defs>

            {/* Cylinder body (center x=70, radius=46, topCy=54, bottomCy=154) */}
            <path
              d="M 24 54 L 24 154 A 46 15 0 0 0 116 154 L 116 54 Z"
              fill="url(#schema-cyl-body)"
              stroke="#334155"
              strokeWidth="1.6"
            />
            <path
              d="M 24 154 A 46 15 0 0 1 116 154"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.1"
              strokeDasharray="4 3"
            />
            <ellipse
              cx="70"
              cy="54"
              rx="46"
              ry="15"
              fill="url(#schema-cyl-top)"
              stroke="#334155"
              strokeWidth="1.6"
            />

            {/* Diameter D across top with clear extension lines & double arrowheads */}
            <line
              x1="24"
              y1="20"
              x2="24"
              y2="50"
              stroke="#64748B"
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <line
              x1="116"
              y1="20"
              x2="116"
              y2="50"
              stroke="#64748B"
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <line
              x1="27"
              y1="25"
              x2="113"
              y2="25"
              stroke="#334155"
              strokeWidth="2"
            />
            <polygon points="24,25 32,21 32,29" fill="#334155" />
            <polygon points="116,25 108,21 108,29" fill="#334155" />
            <text
              x="70"
              y="16"
              textAnchor="middle"
              className="fill-slate-800 text-[15px] font-mono font-bold"
            >
              D
            </text>

            {/* Radius r on top face */}
            <circle cx="70" cy="54" r="3.5" fill="#0369A1" />
            <line
              x1="70"
              y1="54"
              x2="112"
              y2="54"
              stroke="#0369A1"
              strokeWidth="2.6"
            />
            <polygon points="115,54 106,49.5 106,58.5" fill="#0369A1" />
            <text
              x="92"
              y="47"
              textAnchor="middle"
              stroke="#F8FAFC"
              strokeWidth="4"
              paintOrder="stroke"
              className="fill-sky-700 text-[16px] font-mono font-bold"
            >
              r
            </text>

            {/* Height dimension h on the right */}
            <line
              x1="120"
              y1="54"
              x2="146"
              y2="54"
              stroke="#64748B"
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <line
              x1="120"
              y1="154"
              x2="146"
              y2="154"
              stroke="#64748B"
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <line
              x1="140"
              y1="57"
              x2="140"
              y2="151"
              stroke="#B45309"
              strokeWidth="2.6"
            />
            <polygon points="140,54 135.5,63 144.5,63" fill="#B45309" />
            <polygon points="140,154 135.5,145 144.5,145" fill="#B45309" />
            <text
              x="154"
              y="109"
              className="fill-amber-800 text-[16px] font-mono font-bold"
            >
              h
            </text>
          </svg>

          <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
            <div>
              <span className="font-mono font-bold text-sky-700 text-sm">r</span>{' '}
              <span className="font-semibold text-slate-900">(rayon)</span> :
              distance entre le centre du disque et son bord, en{' '}
              <span className="font-mono">cm</span>. Il vaut la moitié du
              diamètre (<span className="font-mono">r = D ÷ 2</span>).
            </div>
            <div>
              <span className="font-mono font-bold text-amber-800 text-sm">h</span>{' '}
              <span className="font-semibold text-slate-900">(hauteur)</span> :
              longueur du cylindre entre ses deux faces circulaires, en{' '}
              <span className="font-mono">cm</span>.
            </div>
          </div>
        </div>

        {/* Column 2: Lengths of the 3 Cylinder Sizes (No Results Shown) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Longueurs du cylindre à utiliser :
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {SIZE_ORDER.map((sizeId) => (
                <button
                  key={sizeId}
                  type="button"
                  onClick={() => setSelectedSize(sizeId)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    selectedSize === sizeId
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {CYLINDER_SIZES[sizeId].label}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Size Dimensions + Formula to compute on calculator */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
            <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div className="bg-white border border-slate-200 rounded px-2.5 py-1.5">
                <div className="text-[11px] font-sans text-slate-500">Diamètre D</div>
                <div className="font-semibold text-slate-900">
                  {formatFrenchNumber(sizeMeta.diameterCm, 1)} cm
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded px-2.5 py-1.5">
                <div className="text-[11px] font-sans text-sky-700">Rayon r = D÷2</div>
                <div className="font-semibold text-sky-800">
                  {formatFrenchNumber(radiusCm, 1)} cm
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded px-2.5 py-1.5">
                <div className="text-[11px] font-sans text-amber-800">Hauteur h</div>
                <div className="font-semibold text-amber-900">
                  {formatFrenchNumber(sizeMeta.heightCm, 2)} cm
                </div>
              </div>
            </div>

            <div className="pt-1 font-mono text-xs tabular-nums text-slate-700 flex flex-wrap items-baseline justify-between gap-2">
              <span>
                À calculer : V = π × {formatFrenchNumber(sizeMeta.heightCm, 2)} ×{' '}
                {formatFrenchNumber(radiusCm, 1)}²
              </span>
              <span className="font-semibold text-slate-900">
                V = ? cm³
              </span>
            </div>
          </div>

          {/* All 3 sizes dimensions table (without volume answers) */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-medium">
                  <th className="py-1.5 pr-2">Taille</th>
                  <th className="py-1.5 px-2 text-right">Diamètre D (cm)</th>
                  <th className="py-1.5 px-2 text-right">Rayon r (cm)</th>
                  <th className="py-1.5 pl-2 text-right">Hauteur h (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {SIZE_ORDER.map((sId) => {
                  const s = CYLINDER_SIZES[sId];
                  const r = s.diameterCm / 2;
                  const isCurrent = sId === selectedSize;
                  return (
                    <tr
                      key={sId}
                      onClick={() => setSelectedSize(sId)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent ? 'bg-sky-50/70 font-semibold text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-1.5 pr-2 font-sans">{s.label}</td>
                      <td className="py-1.5 px-2 text-right">{formatFrenchNumber(s.diameterCm, 1)}</td>
                      <td className="py-1.5 px-2 text-right text-sky-800">{formatFrenchNumber(r, 1)}</td>
                      <td className="py-1.5 pl-2 text-right text-amber-900">{formatFrenchNumber(s.heightCm, 2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Column 3: cm3 to mL Conversion Guide Only */}
        <div className="lg:col-span-3 rounded-lg border border-sky-200/80 bg-sky-50/40 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Convertir les cm³ en mL
            </h3>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Avec <span className="font-mono">r</span> et{' '}
            <span className="font-mono">h</span> en centimètres, la formule
            donne un résultat en{' '}
            <span className="font-mono font-medium text-slate-800">cm³</span>,
            tandis que l’éprouvette graduée mesure en{' '}
            <span className="font-mono font-medium text-slate-800">mL</span>.
          </p>

          <div className="bg-white border border-sky-200 rounded-md px-4 py-3 text-center">
            <div className="font-mono text-base font-bold text-sky-800">
              1 cm³ = 1 mL
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Pour passer des <span className="font-mono">cm³</span> aux{' '}
            <span className="font-mono">mL</span>, on conserve exactement la même
            valeur numérique.
          </p>
        </div>
      </div>
    </section>
  );
}
