import {useState} from 'react';
import {ArrowRight, Power, RotateCcw, Scale} from 'lucide-react';
import {
  CYLINDER_SIZES,
  MATERIALS,
  formatFrenchNumber,
} from '../data/cylinders';
import type {CylinderSpecimen} from '../types/lab';
import {CylinderVisual} from './CylinderVisual';
import {Tooltip} from './Tooltip';

interface DigitalBalanceProps {
  specimen: CylinderSpecimen | null;
  isOn: boolean;
  tareOffsetG: number;
  isProjectorMode?: boolean;
  onTogglePower: () => void;
  onTare: () => void;
  onDropSpecimen: (specimenId: string) => void;
  onRemoveSpecimen: () => void;
  onTransferToCylinder: () => void;
}

export function DigitalBalance({
  specimen,
  isOn,
  tareOffsetG,
  isProjectorMode = false,
  onTogglePower,
  onTare,
  onDropSpecimen,
  onRemoveSpecimen,
  onTransferToCylinder,
}: DigitalBalanceProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const rawMass = specimen ? specimen.massG : 0;
  const displayedMass = isOn ? Number((rawMass - tareOffsetG).toFixed(1)) : null;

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

  return (
    <section
      aria-label="Balance électronique de précision"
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
            Balance électronique
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Portée 500,0 g · Précision 0,1 g
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500">
          {isOn ? 'Allumée' : 'Éteinte'}
        </span>
      </div>

      {/* Interactive Weighing Stage */}
      <div
        className={`flex-1 flex flex-col items-center justify-end py-6 ${
          isProjectorMode ? 'min-h-[340px]' : 'min-h-[300px]'
        }`}
      >
        {/* Specimen Area + Weighing Pan wrapped in Tooltip */}
        <Tooltip
          content={
            specimen
              ? 'Cylindre posé sur le plateau. Cliquez dessus pour le retirer, ou glissez-le vers l’éprouvette.'
              : 'Plateau de pesée : glissez un cylindre ici pour mesurer sa masse en grammes.'
          }
          className="w-full max-w-[240px] flex flex-col items-center"
        >
          <div className="w-full flex flex-col items-center">
            <div
              className={`relative w-full h-[126px] flex flex-col items-center justify-end pb-1 rounded-t-lg transition-colors ${
                isDragOver ? 'bg-sky-100/50' : ''
              }`}
            >
              {specimen ? (
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', specimen.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onClick={onRemoveSpecimen}
                  className="group flex flex-col items-center cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-sky-600 rounded p-1"
                >
                  <CylinderVisual
                    materialId={specimen.materialId}
                    sizeId={specimen.sizeId}
                    scale={1.15}
                  />
                  <span className="mt-1.5 text-[11px] font-medium text-slate-600 group-hover:text-slate-900">
                    {MATERIALS[specimen.materialId].label}{' '}
                    {CYLINDER_SIZES[specimen.sizeId].label}
                  </span>
                </button>
              ) : (
                <div className="flex flex-col items-center justify-center text-center px-4 pb-4 text-slate-400">
                  <Scale className="w-6 h-6 mb-1.5 stroke-[1.5]" />
                  <span className="text-xs">
                    Déposez un cylindre sur le plateau
                  </span>
                </div>
              )}
            </div>

            {/* Brushed Steel Weighing Pan */}
            <div className="w-[210px] h-3 rounded-t-md bg-gradient-to-r from-slate-300 via-slate-100 to-slate-300 border border-slate-400/70 shadow-xs" />
          </div>
        </Tooltip>

        <div className="w-10 h-2.5 bg-slate-400 border-x border-slate-500/60" />

        {/* Balance Body */}
        <div
          className={`w-full bg-slate-100 border border-slate-300 rounded-xl p-4 shadow-xs transition-all ${
            isProjectorMode ? 'max-w-[300px]' : 'max-w-[270px]'
          }`}
        >
          {/* Recessed LCD Screen */}
          <Tooltip
            content="Écran LCD affichant la masse mesurée en grammes (g) à 0,1 g près."
            className="w-full"
          >
            <div
              className={`w-full rounded-lg border px-4 py-3 flex items-center justify-between transition-colors ${
                isOn
                  ? 'bg-[#E6EFE6] border-slate-400/70 text-slate-900'
                  : 'bg-slate-200 border-slate-300 text-slate-400'
              }`}
            >
              <div className="flex flex-col justify-between h-full text-[10px] font-mono uppercase tracking-wider text-slate-500">
                <span>{isOn && tareOffsetG !== 0 ? 'TARE' : '\u00A0'}</span>
                <span>{isOn ? 'STABLE' : 'OFF'}</span>
              </div>
              <div className="text-right font-mono tabular-nums">
                {isOn && displayedMass !== null ? (
                  <div className="flex items-baseline justify-end gap-1.5">
                    <span
                      className={`font-semibold tracking-tight text-slate-900 ${
                        isProjectorMode ? 'text-4xl' : 'text-3xl'
                      }`}
                    >
                      {formatFrenchNumber(displayedMass, 1)}
                    </span>
                    <span className="text-sm font-medium text-slate-600">g</span>
                  </div>
                ) : (
                  <div className="text-2xl font-medium tracking-widest text-slate-400">
                    — — —
                  </div>
                )}
              </div>
            </div>
          </Tooltip>

          {/* Physical Instrument Buttons */}
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <Tooltip
              content="Allume ou éteint l’afficheur de la balance."
              position="bottom"
              className="w-full"
            >
              <button
                type="button"
                onClick={onTogglePower}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 active:translate-y-px transition-all focus-visible:outline-2 focus-visible:outline-sky-600"
              >
                <Power className="w-3.5 h-3.5" />
                ON / OFF
              </button>
            </Tooltip>

            <Tooltip
              content="Remet la balance à 0,0 g pour annuler la masse présente sur le plateau."
              position="bottom"
              className="w-full"
            >
              <button
                type="button"
                onClick={onTare}
                disabled={!isOn}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed active:translate-y-px transition-all focus-visible:outline-2 focus-visible:outline-sky-600"
              >
                TARE (0,0 g)
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-4 border-t border-slate-200 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Tooltip
            content="Retire le cylindre du plateau et le replace sur le portoir."
            className="w-full"
          >
            <button
              type="button"
              disabled={!specimen}
              onClick={onRemoveSpecimen}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retirer
            </button>
          </Tooltip>

          <Tooltip
            content="Transfère directement le cylindre pesé dans l’éprouvette graduée."
            className="w-full"
          >
            <button
              type="button"
              disabled={!specimen}
              onClick={onTransferToCylinder}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-sky-700 text-white text-xs font-medium hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              Vers éprouvette
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Tooltip>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 min-h-[20px]">
          <span>
            {tareOffsetG !== 0 && isOn
              ? `Tare active (${formatFrenchNumber(tareOffsetG, 1)} g)`
              : 'Vérifiez le zéro avant de peser'}
          </span>
        </div>
      </div>
    </section>
  );
}
