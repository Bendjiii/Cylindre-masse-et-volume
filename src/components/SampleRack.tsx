import {Scale, FlaskConical, RotateCcw} from 'lucide-react';
import {
  CYLINDER_SIZES,
  CYLINDER_SPECIMENS,
  MATERIALS,
  MATERIAL_ORDER,
  SIZE_ORDER,
} from '../data/cylinders';
import type {CylinderSpecimen} from '../types/lab';
import {CylinderVisual} from './CylinderVisual';
import {Tooltip} from './Tooltip';

interface SampleRackProps {
  selectedId: string | null;
  onBalanceId: string | null;
  inCylinderId: string | null;
  isProjectorMode?: boolean;
  onSelect: (specimenId: string) => void;
  onPlaceOnBalance: (specimenId: string) => void;
  onPlaceInCylinder: (specimenId: string) => void;
  onReturnToRack: (specimenId: string) => void;
}

export function SampleRack({
  selectedId,
  onBalanceId,
  inCylinderId,
  isProjectorMode = false,
  onSelect,
  onPlaceOnBalance,
  onPlaceInCylinder,
  onReturnToRack,
}: SampleRackProps) {
  const selectedSpecimen: CylinderSpecimen | null =
    CYLINDER_SPECIMENS.find((s) => s.id === selectedId) ?? null;

  const getSpecimenStatus = (id: string): 'rack' | 'balance' | 'cylinder' => {
    if (onBalanceId === id) return 'balance';
    if (inCylinderId === id) return 'cylinder';
    return 'rack';
  };

  return (
    <section
      aria-label="Portoir des cylindres"
      className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-5 ${
        isProjectorMode ? 'border-slate-300 shadow-sm' : 'border-slate-200'
      }`}
    >
      <div>
        <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h2
              className={`font-semibold text-slate-900 ${
                isProjectorMode ? 'text-lg' : 'text-base'
              }`}
            >
              Portoir d’échantillons
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              4 matières · 3 tailles identiques · Glisser ou cliquer
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400 whitespace-nowrap">
            12 cylindres
          </span>
        </div>

        {/* Size Header Row */}
        <div className="grid grid-cols-[88px_repeat(3,minmax(0,1fr))] items-end gap-2 mt-4 mb-2 px-1">
          <div className="text-xs font-medium text-slate-400">Matière</div>
          {SIZE_ORDER.map((sizeId) => {
            const size = CYLINDER_SIZES[sizeId];
            return (
              <div key={sizeId} className="text-center">
                <div className="text-xs font-semibold text-slate-700">
                  {size.label}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-400">
                  Ø {size.diameterCm.toFixed(1).replace('.', ',')} cm
                </div>
              </div>
            );
          })}
        </div>

        {/* 4 Materials x 3 Sizes Grid */}
        <div className="space-y-2">
          {MATERIAL_ORDER.map((materialId) => {
            const material = MATERIALS[materialId];
            return (
              <div
                key={materialId}
                className="grid grid-cols-[88px_repeat(3,minmax(0,1fr))] items-center gap-2 py-2 px-1 border-t border-slate-100 first:border-t-0"
              >
                <div className="pr-1">
                  <div className="text-sm font-medium text-slate-800 leading-tight">
                    {material.label}
                  </div>
                </div>

                {SIZE_ORDER.map((sizeId) => {
                  const specimen = CYLINDER_SPECIMENS.find(
                    (s) => s.materialId === materialId && s.sizeId === sizeId
                  )!;
                  const status = getSpecimenStatus(specimen.id);
                  const isSelected = selectedId === specimen.id;

                  return (
                    <Tooltip
                      key={specimen.id}
                      content={`Cylindre en ${material.label.toLowerCase()} (${CYLINDER_SIZES[sizeId].label.toLowerCase()}). Cliquez pour sélectionner ou glissez vers la balance ou l’éprouvette.`}
                      align={sizeId === 'petit' ? 'left' : 'center'}
                      className="w-full"
                    >
                      <button
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', specimen.id);
                          e.dataTransfer.effectAllowed = 'move';
                          onSelect(specimen.id);
                        }}
                        onClick={() => onSelect(specimen.id)}
                        aria-label={`${material.label} ${CYLINDER_SIZES[sizeId].label}`}
                        aria-pressed={isSelected}
                        className={`group relative w-full flex flex-col items-center justify-end min-h-[82px] p-2 rounded-lg border transition-colors cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                          isSelected
                            ? 'bg-sky-50/70 border-sky-500'
                            : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-100/80 hover:border-slate-300'
                        }`}
                      >
                        {status === 'rack' ? (
                          <div className="flex items-end justify-center h-[62px] transition-transform duration-150 group-hover:-translate-y-0.5">
                            <CylinderVisual
                              materialId={materialId}
                              sizeId={sizeId}
                              scale={0.72}
                            />
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-[62px] w-full border border-dashed border-slate-300 rounded bg-white/70 px-1">
                            <span className="text-[10px] font-medium text-slate-500 leading-tight text-center">
                              {status === 'balance' ? 'Sur balance' : 'Dans éprouvette'}
                            </span>
                          </div>
                        )}
                      </button>
                    </Tooltip>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Specimen Action Bar */}
      <div className="pt-4 border-t border-slate-200">
        {selectedSpecimen ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="font-medium text-slate-900">
                Cylindre sélectionné :{' '}
                <span className="font-semibold">
                  {MATERIALS[selectedSpecimen.materialId].label}{' '}
                  {CYLINDER_SIZES[selectedSpecimen.sizeId].label}
                </span>
              </div>
              <span className="font-mono text-slate-500 tabular-nums">
                h = {selectedSpecimen.heightCm.toFixed(2).replace('.', ',')} cm
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Tooltip
                content="Pose le cylindre sélectionné sur le plateau de la balance pour mesurer sa masse."
                align="left"
                className="w-full"
              >
                <button
                  type="button"
                  onClick={() => onPlaceOnBalance(selectedSpecimen.id)}
                  disabled={onBalanceId === selectedSpecimen.id}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <Scale className="w-3.5 h-3.5 text-slate-600" />
                  Poser sur balance
                </button>
              </Tooltip>

              <Tooltip
                content="Plonge le cylindre sélectionné dans l’éprouvette graduée pour observer le volume déplacé."
                align="right"
                className="w-full"
              >
                <button
                  type="button"
                  onClick={() => onPlaceInCylinder(selectedSpecimen.id)}
                  disabled={inCylinderId === selectedSpecimen.id}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg bg-sky-700 text-white hover:bg-sky-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  Plonger dans l’eau
                </button>
              </Tooltip>
            </div>

            {(onBalanceId === selectedSpecimen.id ||
              inCylinderId === selectedSpecimen.id) && (
              <Tooltip
                content="Retire le cylindre de l’instrument et le replace sur son emplacement du portoir."
                className="w-full"
              >
                <button
                  type="button"
                  onClick={() => onReturnToRack(selectedSpecimen.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reposer sur le portoir
                </button>
              </Tooltip>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500 text-center py-2">
            Sélectionnez un cylindre ou faites-le glisser vers un instrument.
          </p>
        )}
      </div>
    </section>
  );
}
