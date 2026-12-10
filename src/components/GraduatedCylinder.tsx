import {useEffect, useRef, useState} from 'react';
import {AlertTriangle, RotateCcw} from 'lucide-react';
import {
  CYLINDER_SIZES,
  MATERIALS,
  formatFrenchNumber,
} from '../data/cylinders';
import type {CylinderSpecimen} from '../types/lab';
import {CylinderVisual} from './CylinderVisual';
import {Tooltip} from './Tooltip';

interface GraduatedCylinderProps {
  specimen: CylinderSpecimen | null;
  initialWaterMl: number;
  isProjectorMode?: boolean;
  onChangeInitialWater: (ml: number) => void;
  onDropSpecimen: (specimenId: string) => void;
  onRemoveSpecimen: () => void;
}

const MAX_ML = 100;
const TUBE_X = 68;
const TUBE_W = 86;
const TUBE_TOP_Y = 24;
const TUBE_BOTTOM_Y = 304;
const PX_PER_ML = (TUBE_BOTTOM_Y - TUBE_TOP_Y - 20) / MAX_ML;

function mlToY(ml: number): number {
  const clamped = Math.max(0, Math.min(MAX_ML + 12, ml));
  return TUBE_BOTTOM_Y - clamped * PX_PER_ML;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInQuad(t: number): number {
  return t * t;
}

export function GraduatedCylinder({
  specimen,
  initialWaterMl,
  isProjectorMode = false,
  onChangeInitialWater,
  onDropSpecimen,
  onRemoveSpecimen,
}: GraduatedCylinderProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Target displaced volume in mL
  let targetDisplacedMl = 0;

  if (specimen) {
    if (specimen.floatsInWater) {
      targetDisplacedMl = Number(specimen.massG.toFixed(1));
    } else {
      targetDisplacedMl = specimen.volumeCm3;
    }
  }

  const targetTotalWaterMl = Number(
    (initialWaterMl + targetDisplacedMl).toFixed(1)
  );

  const cylDimensions =
    specimen?.sizeId === 'petit'
      ? {w: 34, h: 48}
      : specimen?.sizeId === 'moyen'
        ? {w: 41, h: 66}
        : {w: 45, h: 84};

  const getTargetCylTopY = (
    spec: CylinderSpecimen | null,
    waterMl: number
  ): number => {
    if (!spec) return -cylDimensions.h;
    const waterY = mlToY(Math.min(waterMl, MAX_ML + 4));
    if (spec.floatsInWater) {
      return waterY - cylDimensions.h * 0.35;
    }
    return TUBE_BOTTOM_Y - cylDimensions.h - 4;
  };

  const targetCylTopY = getTargetCylTopY(specimen, targetTotalWaterMl);

  // Animated state for smooth cylinder drop, buoyancy bob, splash & rising water
  const [animCylY, setAnimCylY] = useState<number>(targetCylTopY);
  const [animWaterMl, setAnimWaterMl] = useState<number>(targetTotalWaterMl);
  const [splashProgress, setSplashProgress] = useState<number>(0);

  const prevSpecimenIdRef = useRef<string | null>(null);
  const currentCylYRef = useRef<number>(targetCylTopY);
  const currentWaterMlRef = useRef<number>(targetTotalWaterMl);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const specimenChanged = specimen?.id !== prevSpecimenIdRef.current;

    prevSpecimenIdRef.current = specimen?.id ?? null;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // No specimen or reduced motion: snap immediately
    if (!specimen || prefersReducedMotion) {
      currentCylYRef.current = targetCylTopY;
      currentWaterMlRef.current = targetTotalWaterMl;
      setAnimCylY(targetCylTopY);
      setAnimWaterMl(targetTotalWaterMl);
      setSplashProgress(0);
      return;
    }

    if (specimenChanged) {
      // Full introduction animation: drop from above top rim -> hit water -> splash/bubbles -> settle
      const startY = -cylDimensions.h + 4;
      const v0Y = mlToY(initialWaterMl);
      const contactY = v0Y - cylDimensions.h;
      const finalY = targetCylTopY;
      const startWater = initialWaterMl;
      const endWater = targetTotalWaterMl;
      const floats = specimen.floatsInWater;

      const totalDuration = floats ? 1050 : 900;
      const entrySplit = 0.34;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / totalDuration);

        let nextY = finalY;
        let nextWater = endWater;
        let nextSplash = 0;

        if (p < entrySplit) {
          const airP = p / entrySplit;
          nextY = startY + (contactY - startY) * easeInQuad(airP);
          nextWater = startWater;
          nextSplash = 0;
        } else {
          const waterP = (p - entrySplit) / (1 - entrySplit);
          const waterEase = easeOutCubic(Math.min(1, waterP * 1.25));
          nextWater = startWater + (endWater - startWater) * waterEase;
          nextSplash = Math.min(1, waterP * 1.15);

          if (floats) {
            const baseProgress = easeOutCubic(Math.min(1, waterP * 1.4));
            const baseY = contactY + (finalY - contactY) * baseProgress;
            const dampedBounce =
              Math.sin(waterP * Math.PI * 2.5) * Math.exp(-waterP * 3.4) * 14;
            nextY = baseY + dampedBounce;
          } else {
            nextY = contactY + (finalY - contactY) * easeOutCubic(waterP);
          }
        }

        currentCylYRef.current = nextY;
        currentWaterMlRef.current = nextWater;
        setAnimCylY(nextY);
        setAnimWaterMl(nextWater);
        setSplashProgress(nextSplash >= 1 ? 0 : nextSplash);

        if (p < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          currentCylYRef.current = finalY;
          currentWaterMlRef.current = endWater;
          setAnimCylY(finalY);
          setAnimWaterMl(endWater);
          setSplashProgress(0);
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    } else {
      // Initial water slider adjusted while empty
      currentCylYRef.current = targetCylTopY;
      currentWaterMlRef.current = targetTotalWaterMl;
      setAnimCylY(targetCylTopY);
      setAnimWaterMl(targetTotalWaterMl);
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [
    specimen,
    initialWaterMl,
    targetCylTopY,
    targetTotalWaterMl,
    cylDimensions.h,
  ]);

  const displayedTotalWaterMl = Number(animWaterMl.toFixed(1));
  const displayedDisplacedMl = Math.max(
    0,
    Number((displayedTotalWaterMl - initialWaterMl).toFixed(1))
  );
  const isOverflow = targetTotalWaterMl > MAX_ML;
  const waterSurfaceY = mlToY(Math.min(animWaterMl, MAX_ML + 4));

  // Meniscus Magnifier calculations (follows animated water level smoothly)
  const zoomCenterMl = Math.min(MAX_ML, animWaterMl);
  const zoomSpanMl = 12;
  const zoomMinMl = Math.max(0, Math.floor(zoomCenterMl - zoomSpanMl / 2));
  const zoomMaxMl = Math.min(MAX_ML, zoomMinMl + zoomSpanMl);
  const zoomHeight = 160;
  const zoomScalePxPerMl = zoomHeight / Math.max(8, zoomMaxMl - zoomMinMl);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const id = e.dataTransfer.getData('text/plain');
    if (id) {
      onDropSpecimen(id);
    }
  };

  const ticks = [];
  for (let ml = 2; ml <= MAX_ML; ml += 2) {
    const isMajor = ml % 10 === 0;
    const isMedium = !isMajor && ml % 5 === 0;
    ticks.push({ml, y: mlToY(ml), isMajor, isMedium});
  }

  // Rising bubbles & splash coordinates during entry
  const showSplashEffects = specimen !== null && splashProgress > 0 && splashProgress < 0.98;
  const bubbleOpacity = showSplashEffects
    ? Math.sin(splashProgress * Math.PI) * 0.85
    : 0;

  return (
    <section
      aria-label="Éprouvette graduée de 100 mL"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`bg-white border rounded-xl p-5 flex flex-col justify-between transition-colors ${
        isDragOver
          ? 'border-sky-500 bg-sky-50/30'
          : isProjectorMode
            ? 'border-slate-300 shadow-sm'
            : 'border-slate-200'
      }`}
    >
      {/* Header */}
      <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h2
            className={`font-semibold text-slate-900 ${
              isProjectorMode ? 'text-lg' : 'text-base'
            }`}
          >
            Éprouvette graduée
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Capacité 100 mL · Lecture au bas du ménisque
          </p>
        </div>
        <span
          className={`font-mono tabular-nums text-slate-500 ${
            isProjectorMode ? 'text-sm font-semibold text-slate-700' : 'text-xs'
          }`}
        >
          V₀ = {formatFrenchNumber(initialWaterMl, 1)} mL
        </span>
      </div>

      {/* Interactive Cylinder + Meniscus Loupe */}
      <div
        className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-5 py-4 ${
          isProjectorMode ? 'min-h-[340px]' : 'min-h-[300px]'
        }`}
      >
        {/* Graduated Cylinder 3-Layer Sandwich Stage */}
        <Tooltip
          content={
            specimen
              ? 'Cylindre immergé dans l’éprouvette. Cliquez dessus pour le retirer et vider l’éprouvette.'
              : 'Éprouvette graduée (0 à 100 mL) : glissez un cylindre dedans pour mesurer la montée du niveau d’eau.'
          }
          className="shrink-0"
        >
          <div
            className={`relative w-[200px] h-[332px] shrink-0 select-none transition-transform duration-200 ${
              isProjectorMode ? 'sm:scale-105 origin-center' : ''
            }`}
          >
            {/* Layer 1: Back Glass, Base, Water Column, Splash & Bubbles */}
            <svg
              width="200"
              height="332"
              viewBox="0 0 200 332"
              className="overflow-visible"
            >
              <defs>
                <linearGradient id="glass-tube" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(226,232,240,0.45)" />
                  <stop offset="18%" stopColor="rgba(255,255,255,0.65)" />
                  <stop offset="82%" stopColor="rgba(241,245,249,0.2)" />
                  <stop offset="100%" stopColor="rgba(203,213,225,0.5)" />
                </linearGradient>
                <linearGradient id="water-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(56, 189, 248, 0.38)" />
                  <stop offset="100%" stopColor="rgba(2, 132, 199, 0.52)" />
                </linearGradient>
                <clipPath id="tube-interior">
                  <rect
                    x={TUBE_X + 1}
                    y={TUBE_TOP_Y}
                    width={TUBE_W - 2}
                    height={TUBE_BOTTOM_Y - TUBE_TOP_Y}
                    rx="2"
                  />
                </clipPath>
              </defs>

              {/* Hexagonal laboratory base */}
              <path
                d={`M ${TUBE_X - 24} 324 L ${TUBE_X + TUBE_W + 24} 324 L ${TUBE_X + TUBE_W + 14} 310 L ${TUBE_X - 14} 310 Z`}
                fill="#E2E8F0"
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <rect
                x={TUBE_X - 4}
                y={TUBE_BOTTOM_Y}
                width={TUBE_W + 8}
                height={7}
                rx="2"
                fill="#CBD5E1"
                stroke="#94A3B8"
                strokeWidth="1"
              />

              {/* Tube background */}
              <rect
                x={TUBE_X}
                y={TUBE_TOP_Y}
                width={TUBE_W}
                height={TUBE_BOTTOM_Y - TUBE_TOP_Y}
                fill="url(#glass-tube)"
                stroke="#94A3B8"
                strokeWidth="1.4"
              />

              {/* Water Layer */}
              <g clipPath="url(#tube-interior)">
                <path
                  d={`M ${TUBE_X} ${waterSurfaceY - 4} Q ${TUBE_X + TUBE_W / 2} ${waterSurfaceY + 5} ${TUBE_X + TUBE_W} ${waterSurfaceY - 4} L ${TUBE_X + TUBE_W} ${TUBE_BOTTOM_Y} L ${TUBE_X} ${TUBE_BOTTOM_Y} Z`}
                  fill="url(#water-fill)"
                />

                {specimen && (
                  <line
                    x1={TUBE_X + 2}
                    y1={mlToY(initialWaterMl)}
                    x2={TUBE_X + TUBE_W - 2}
                    y2={mlToY(initialWaterMl)}
                    stroke="#0369A1"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity="0.65"
                  />
                )}

                {/* Animated Splash Ripple & Rising Air Micro-Bubbles */}
                {showSplashEffects && (
                  <g opacity={bubbleOpacity}>
                    <ellipse
                      cx={TUBE_X + TUBE_W / 2}
                      cy={waterSurfaceY}
                      rx={10 + splashProgress * 28}
                      ry={2 + splashProgress * 2}
                      fill="none"
                      stroke="#7DD3FC"
                      strokeWidth="1.4"
                    />
                    <circle
                      cx={TUBE_X + 24}
                      cy={Math.max(
                        waterSurfaceY + 6,
                        animCylY + cylDimensions.h * 0.6 - splashProgress * 36
                      )}
                      r="2.2"
                      fill="rgba(255,255,255,0.85)"
                    />
                    <circle
                      cx={TUBE_X + TUBE_W - 23}
                      cy={Math.max(
                        waterSurfaceY + 8,
                        animCylY + cylDimensions.h * 0.75 - splashProgress * 44
                      )}
                      r="1.7"
                      fill="rgba(255,255,255,0.8)"
                    />
                    <circle
                      cx={TUBE_X + TUBE_W / 2 - 9}
                      cy={Math.max(
                        waterSurfaceY + 5,
                        animCylY + cylDimensions.h * 0.4 - splashProgress * 28
                      )}
                      r="1.4"
                      fill="rgba(255,255,255,0.75)"
                    />
                  </g>
                )}
              </g>
            </svg>

            {/* Layer 2: Smoothly Animated Specimen */}
            {specimen && (
              <div
                style={{
                  left: `${TUBE_X + (TUBE_W - cylDimensions.w) / 2}px`,
                  top: '0px',
                  width: `${cylDimensions.w}px`,
                  height: `${cylDimensions.h + 4}px`,
                  transform: `translate3d(0, ${animCylY}px, 0)`,
                }}
                className="absolute z-10 flex items-center justify-center"
              >
                <button
                  type="button"
                  className="flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 rounded"
                  onClick={onRemoveSpecimen}
                  aria-label="Retirer le cylindre de l’éprouvette"
                >
                  <CylinderVisual
                    materialId={specimen.materialId}
                    sizeId={specimen.sizeId}
                    scale={1}
                  />
                </button>
              </div>
            )}

            {/* Layer 3: Front Glass Specular, Meniscus Line, Rim & Graduation Ticks */}
            <svg
              width="200"
              height="332"
              viewBox="0 0 200 332"
              className="absolute inset-0 z-20 pointer-events-none overflow-visible"
            >
              {/* Meniscus front highlight curve */}
              <path
                d={`M ${TUBE_X} ${waterSurfaceY - 4} Q ${TUBE_X + TUBE_W / 2} ${waterSurfaceY + 5} ${TUBE_X + TUBE_W} ${waterSurfaceY - 4}`}
                fill="none"
                stroke="#0284C7"
                strokeWidth="1.6"
              />

              {/* Glass front specular reflection */}
              <rect
                x={TUBE_X + 6}
                y={TUBE_TOP_Y + 4}
                width="5"
                height={TUBE_BOTTOM_Y - TUBE_TOP_Y - 12}
                rx="2"
                fill="rgba(255,255,255,0.34)"
              />

              {/* Top rim lip */}
              <path
                d={`M ${TUBE_X - 4} ${TUBE_TOP_Y} L ${TUBE_X + TUBE_W + 4} ${TUBE_TOP_Y}`}
                stroke="#64748B"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {/* Graduation Ticks & Labels */}
              {ticks.map(({ml, y, isMajor, isMedium}) => (
                <g key={ml}>
                  <line
                    x1={TUBE_X + TUBE_W - (isMajor ? 18 : isMedium ? 12 : 7)}
                    y1={y}
                    x2={TUBE_X + TUBE_W}
                    y2={y}
                    stroke={isMajor ? '#1E293B' : '#64748B'}
                    strokeWidth={isMajor ? '1.3' : '0.8'}
                  />
                  {isMajor && (
                    <text
                      x={TUBE_X - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      className={`fill-slate-600 font-mono tabular-nums ${
                        isProjectorMode ? 'text-[11px] font-semibold' : 'text-[10px]'
                      }`}
                    >
                      {ml}
                    </text>
                  )}
                </g>
              ))}

              <text
                x={TUBE_X - 6}
                y={TUBE_TOP_Y - 6}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono font-semibold"
              >
                mL
              </text>
            </svg>
          </div>
        </Tooltip>

        {/* Meniscus Magnifier (Loupe ×3) + Live Reading strictly in mL */}
        <div
          className={`w-full flex flex-col gap-3 ${
            isProjectorMode ? 'sm:w-[196px]' : 'sm:w-[168px]'
          }`}
        >
          <Tooltip
            content="Loupe (×3) centrée sur la surface de l’eau : lisez toujours le volume au point le plus bas du ménisque."
            align="right"
            className="w-full"
          >
            <div className="w-full border border-slate-200 rounded-lg bg-slate-50/70 p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 mb-2">
                <span>Loupe ménisque</span>
                <span className="font-mono text-slate-400">×3</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
                <svg
                  width="100%"
                  height={zoomHeight}
                  viewBox={`0 0 140 ${zoomHeight}`}
                  aria-label={`Zoom ménisque à ${formatFrenchNumber(displayedTotalWaterMl, 1)} millilitres`}
                >
                  {(() => {
                    const range = Math.max(8, zoomMaxMl - zoomMinMl);
                    const meniscusY =
                      zoomHeight - (zoomCenterMl - zoomMinMl) * zoomScalePxPerMl;
                    const v0ZoomY =
                      zoomHeight - (initialWaterMl - zoomMinMl) * zoomScalePxPerMl;

                    const zoomTicks = [];
                    for (let m = zoomMinMl; m <= zoomMaxMl; m += 1) {
                      const ty = zoomHeight - (m - zoomMinMl) * zoomScalePxPerMl;
                      zoomTicks.push({m, ty});
                    }

                    return (
                      <>
                        <path
                          d={`M 0 ${meniscusY - 5} Q 70 ${meniscusY + 5} 140 ${meniscusY - 5} L 140 ${zoomHeight} L 0 ${zoomHeight} Z`}
                          fill="rgba(14, 165, 233, 0.25)"
                        />
                        <path
                          d={`M 0 ${meniscusY - 5} Q 70 ${meniscusY + 5} 140 ${meniscusY - 5}`}
                          fill="none"
                          stroke="#0284C7"
                          strokeWidth="2"
                        />

                        <line
                          x1="0"
                          y1={meniscusY}
                          x2="140"
                          y2={meniscusY}
                          stroke="#0369A1"
                          strokeWidth="1"
                          strokeDasharray="4 2"
                        />

                        {specimen &&
                          initialWaterMl >= zoomMinMl &&
                          initialWaterMl <= zoomMaxMl && (
                            <line
                              x1="0"
                              y1={v0ZoomY}
                              x2="140"
                              y2={v0ZoomY}
                              stroke="#94A3B8"
                              strokeWidth="1"
                              strokeDasharray="2 2"
                            />
                          )}

                        {zoomTicks.map(({m, ty}) => {
                          if (m < 0 || m > MAX_ML || range <= 0) return null;
                          const major = m % 5 === 0;
                          return (
                            <g key={m}>
                              <line
                                x1={major ? 96 : 112}
                                y1={ty}
                                x2="140"
                                y2={ty}
                                stroke={major ? '#1E293B' : '#94A3B8'}
                                strokeWidth={major ? '1.3' : '0.8'}
                              />
                              {major && (
                                <text
                                  x="90"
                                  y={ty + 3.5}
                                  textAnchor="end"
                                  className="fill-slate-700 text-[10px] font-mono tabular-nums font-medium"
                                >
                                  {m}
                                </text>
                              )}
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between font-mono tabular-nums">
                <span className="text-[11px] text-slate-500">
                  {specimen ? 'Niveau V₁' : 'Niveau V₀'}
                </span>
                <span
                  className={`font-semibold text-slate-900 ${
                    isProjectorMode ? 'text-xl' : 'text-base'
                  }`}
                >
                  {formatFrenchNumber(displayedTotalWaterMl, 1)}{' '}
                  <span className="text-xs font-normal text-slate-500">mL</span>
                </span>
              </div>

              {specimen && (
                <div className="mt-1 flex items-baseline justify-between font-mono tabular-nums border-t border-slate-200 pt-1.5">
                  <span className="text-[11px] text-slate-500">V₁ − V₀</span>
                  <span
                    className={`font-semibold text-sky-700 ${
                      isProjectorMode ? 'text-base' : 'text-sm'
                    }`}
                  >
                    {formatFrenchNumber(displayedDisplacedMl, 1)} mL
                  </span>
                </div>
              )}
            </div>
          </Tooltip>

          {/* Initial Water Slider (when empty) */}
          <Tooltip
            content={
              specimen
                ? 'Retirez d’abord le cylindre pour modifier le volume d’eau initial V₀.'
                : 'Réglez le niveau d’eau initial V₀ (entre 30 et 65 mL) avant d’immerger un cylindre.'
            }
            align="right"
            className="w-full"
          >
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="v0-slider" className="font-medium text-slate-700">
                  Volume initial V₀
                </label>
                <span className="font-mono tabular-nums text-slate-600">
                  {initialWaterMl} mL
                </span>
              </div>
              <input
                id="v0-slider"
                type="range"
                min={30}
                max={65}
                step={5}
                disabled={specimen !== null}
                value={initialWaterMl}
                onChange={(e) => onChangeInitialWater(Number(e.target.value))}
                className="w-full accent-sky-700 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              />
              {specimen && (
                <p className="text-[11px] text-slate-400">
                  Retirez le cylindre pour ajuster V₀
                </p>
              )}
            </div>
          </Tooltip>
        </div>
      </div>

      {/* Contextual Notice for Wood Floating or Overflow */}
      {isOverflow && (
        <div className="mb-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>
            Débordement (&gt; 100 mL). Retirez le cylindre et diminuez V₀.
          </span>
        </div>
      )}

      {specimen && specimen.floatsInWater && (
        <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 leading-snug">
          Le bois flotte naturellement à la surface de l’eau.
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-4 border-t border-slate-200 space-y-2">
        <Tooltip
          content="Sort le cylindre de l’éprouvette et le replace sur son emplacement du portoir."
          className="w-full"
        >
          <button
            type="button"
            disabled={!specimen}
            onClick={onRemoveSpecimen}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retirer le cylindre
          </button>
        </Tooltip>

        <div className="flex items-center justify-between text-[11px] text-slate-500 min-h-[20px]">
          <span>
            {specimen
              ? `${MATERIALS[specimen.materialId].label} ${CYLINDER_SIZES[specimen.sizeId].label} dans l’éprouvette`
              : 'Glissez un cylindre dans l’éprouvette'}
          </span>
        </div>
      </div>
    </section>
  );
}
