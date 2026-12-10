import {useEffect, useRef, useState} from 'react';
import {Maximize2, Minimize2} from 'lucide-react';
import {CylinderVolumeFormula} from './components/CylinderVolumeFormula';
import {DigitalBalance} from './components/DigitalBalance';
import {GraduatedCylinder} from './components/GraduatedCylinder';
import {LabProtocol} from './components/LabProtocol';
import {SampleRack} from './components/SampleRack';
import {Tooltip} from './components/Tooltip';
import {getSpecimenById} from './data/cylinders';

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>('aluminium-moyen');
  const [onBalanceId, setOnBalanceId] = useState<string | null>(null);
  const [inCylinderId, setInCylinderId] = useState<string | null>(null);

  const [balanceIsOn, setBalanceIsOn] = useState(true);
  const [tareOffsetG, setTareOffsetG] = useState(0);

  const [initialWaterMl, setInitialWaterMl] = useState(50);

  const [isProjectorMode, setIsProjectorMode] = useState(false);
  const nativeFullscreenRef = useRef(false);

  const balanceSpecimen = getSpecimenById(onBalanceId);
  const cylinderSpecimen = getSpecimenById(inCylinderId);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      if (nativeFullscreenRef.current && !active) {
        nativeFullscreenRef.current = false;
        setIsProjectorMode(false);
      } else if (active) {
        nativeFullscreenRef.current = true;
        setIsProjectorMode(true);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isProjectorMode && !document.fullscreenElement) {
        setIsProjectorMode(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProjectorMode]);

  const handleToggleProjectorFullscreen = async () => {
    const nextState = !isProjectorMode;
    setIsProjectorMode(nextState);

    try {
      if (nextState) {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
          nativeFullscreenRef.current = true;
        }
      } else if (document.fullscreenElement && document.exitFullscreen) {
        nativeFullscreenRef.current = false;
        await document.exitFullscreen();
      }
    } catch {
      // Fallback gracefully when native Fullscreen API is blocked (e.g. iframe sandbox)
      nativeFullscreenRef.current = false;
    }
  };

  const handlePlaceOnBalance = (specimenId: string) => {
    setSelectedId(specimenId);
    if (inCylinderId === specimenId) {
      setInCylinderId(null);
    }
    setOnBalanceId(specimenId);
  };

  const handlePlaceInCylinder = (specimenId: string) => {
    setSelectedId(specimenId);
    if (onBalanceId === specimenId) {
      setOnBalanceId(null);
    }
    setInCylinderId(specimenId);
  };

  const handleReturnToRack = (specimenId: string) => {
    if (onBalanceId === specimenId) setOnBalanceId(null);
    if (inCylinderId === specimenId) {
      setInCylinderId(null);
    }
  };

  const handleTransferToCylinder = () => {
    if (!onBalanceId) return;
    handlePlaceInCylinder(onBalanceId);
  };

  const handleTare = () => {
    if (!balanceIsOn) return;
    setTareOffsetG(balanceSpecimen ? balanceSpecimen.massG : 0);
  };

  const handleResetAll = () => {
    setOnBalanceId(null);
    setInCylinderId(null);
    setTareOffsetG(0);
    setBalanceIsOn(true);
    setInitialWaterMl(50);
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-slate-50 text-slate-900 ${
        isProjectorMode ? 'fixed inset-0 z-50 overflow-y-auto' : ''
      }`}
    >
      {/* Top Bar */}
      <header
        className={`sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b ${
          isProjectorMode ? 'border-slate-300' : 'border-slate-200'
        }`}
      >
        <div
          className={`mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8 ${
            isProjectorMode ? 'max-w-none h-14' : 'max-w-[1360px] h-16'
          }`}
        >
          <a
            href="#paillasse"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Atelier Masse &amp; Volume
          </a>

          {!isProjectorMode && (
            <nav
              aria-label="Navigation principale"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
            >
              <a
                href="#protocole"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Mode d’emploi
              </a>
              <a
                href="#paillasse"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Paillasse
              </a>
              <a
                href="#formule-volume"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Formule du volume
              </a>
            </nav>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <Tooltip
              content={
                isProjectorMode
                  ? 'Quitte le mode plein écran et rétablit l’affichage standard (Échap).'
                  : 'Passe en plein écran et agrandit la paillasse pour la projection en classe sur vidéoprojecteur.'
              }
              position="bottom"
              align="right"
            >
              <button
                type="button"
                onClick={handleToggleProjectorFullscreen}
                aria-pressed={isProjectorMode}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  isProjectorMode
                    ? 'bg-sky-700 border-sky-700 text-white hover:bg-sky-800'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                {isProjectorMode ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    Quitter plein écran
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    Plein écran
                  </>
                )}
              </button>
            </Tooltip>

            <Tooltip
              content="Replace tous les cylindres sur le portoir et remet la balance et l’éprouvette à leur état initial."
              position="bottom"
              align="right"
            >
              <button
                type="button"
                onClick={handleResetAll}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                Réinitialiser le TP
              </button>
            </Tooltip>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lab-bench-grid flex flex-col">
        <div
          className={`w-full mx-auto flex-1 flex flex-col ${
            isProjectorMode
              ? 'max-w-none px-4 sm:px-6 lg:px-10 py-4 space-y-4'
              : 'max-w-[1360px] px-4 sm:px-6 lg:px-8 py-7 space-y-6'
          }`}
        >
          {/* Page Header (hidden in projector fullscreen mode so instruments dominate the screen) */}
          {!isProjectorMode && (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  Mesure de masse et de volume de cylindres
                </h1>
                <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                  Pesez chaque cylindre sur la balance puis immergez-le dans l’éprouvette graduée pour comparer bois, PVC, aluminium et cuivre sur trois tailles identiques.
                </p>
              </div>
              <div className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                4 matières · 3 tailles · 12 cylindres
              </div>
            </div>
          )}

          {/* Protocol above the three instrument windows */}
          <LabProtocol compact={isProjectorMode} />

          {/* Interactive Lab Workbench */}
          <section
            id="paillasse"
            aria-label="Paillasse interactive"
            className={isProjectorMode ? 'flex-1 flex flex-col' : ''}
          >
            <div
              className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch ${
                isProjectorMode ? 'flex-1' : ''
              }`}
            >
              <div className="lg:col-span-4 flex flex-col [&>section]:flex-1">
                <SampleRack
                  selectedId={selectedId}
                  onBalanceId={onBalanceId}
                  inCylinderId={inCylinderId}
                  isProjectorMode={isProjectorMode}
                  onSelect={setSelectedId}
                  onPlaceOnBalance={handlePlaceOnBalance}
                  onPlaceInCylinder={handlePlaceInCylinder}
                  onReturnToRack={handleReturnToRack}
                />
              </div>

              <div className="lg:col-span-4 flex flex-col [&>section]:flex-1">
                <DigitalBalance
                  specimen={balanceSpecimen}
                  isOn={balanceIsOn}
                  tareOffsetG={tareOffsetG}
                  isProjectorMode={isProjectorMode}
                  onTogglePower={() => setBalanceIsOn((prev) => !prev)}
                  onTare={handleTare}
                  onDropSpecimen={handlePlaceOnBalance}
                  onRemoveSpecimen={() =>
                    onBalanceId && handleReturnToRack(onBalanceId)
                  }
                  onTransferToCylinder={handleTransferToCylinder}
                />
              </div>

              <div className="lg:col-span-4 flex flex-col [&>section]:flex-1">
                <GraduatedCylinder
                  specimen={cylinderSpecimen}
                  initialWaterMl={initialWaterMl}
                  isProjectorMode={isProjectorMode}
                  onChangeInitialWater={setInitialWaterMl}
                  onDropSpecimen={handlePlaceInCylinder}
                  onRemoveSpecimen={() =>
                    inCylinderId && handleReturnToRack(inCylinderId)
                  }
                />
              </div>
            </div>
          </section>

          {/* Full-width mathematical volume formula & cm3 to mL conversion */}
          <CylinderVolumeFormula
            activeSizeId={
              cylinderSpecimen?.sizeId ?? getSpecimenById(selectedId)?.sizeId ?? null
            }
          />
        </div>
      </main>

      {/* Clean Minimal Footer (hidden in projector fullscreen mode) */}
      {!isProjectorMode && (
        <footer className="bg-white border-t border-slate-200 py-5">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-1.5 text-xs text-slate-500">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
              <span>
                Atelier Masse &amp; Volume · Travaux pratiques de physique-chimie
              </span>
              <span>PVC · Aluminium · Cuivre · Bois</span>
            </div>
            <p className="text-center sm:text-left text-slate-500">
              Application réalisée à des fins éducatives avec Google AI Studio (modèle Gemini). Conception et développement : Benjamin Marchetti.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
