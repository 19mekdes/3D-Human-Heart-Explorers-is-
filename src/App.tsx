import { Maximize2, Minimize2, Rotate3D } from 'lucide-react';
import { useCallback, useState } from 'react';
import { CIRCULATION_STAGES } from './data/heartData';
import { HeartPartId, ViewMode } from './types/heart';
import { CardiacCycleState } from './utils/cardiacMath';
import { HeartCanvas } from './components/heart/HeartCanvas';
import { TopHeader } from './components/ui/TopHeader';
import { RightInspectorPanel } from './components/ui/RightInspectorPanel';
import { BottomControlBar } from './components/ui/BottomControlBar';

export default function App() {
  const [focus, setFocus] = useState(false);
  const [rotate, setRotate] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSlowMotion, setIsSlowMotion] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [viewMode, setViewMode] = useState<ViewMode>('external');
  const [showLabels, setShowLabels] = useState(false);
  const [selectedPart, setSelectedPart] = useState<HeartPartId | null>(
    'left-ventricle'
  );
  const [hoveredPart, setHoveredPart] = useState<HeartPartId | null>(null);
  const [activeStageStep, setActiveStageStep] = useState(1);
  const [phaseName, setPhaseName] =
    useState<CardiacCycleState['phaseName']>('Atrial Systole');

  const [resetCameraCounter, setResetCameraCounter] = useState(0);
  const [restartCounter, setRestartCounter] = useState(0);
  const [jumpProgressRequest, setJumpProgressRequest] = useState<{
    progress: number;
    nonce: number;
  } | null>(null);

  const effectiveSpeed = isSlowMotion ? speed * 0.25 : speed;
  const simulatedBpm = Math.round(72 * effectiveSpeed);

  const activeStage =
    CIRCULATION_STAGES.find((s) => s.step === activeStageStep) ??
    CIRCULATION_STAGES[0];

  const handleRestart = useCallback(() => {
    setRestartCounter((c) => c + 1);
    setActiveStageStep(1);
    setIsPlaying(true);
  }, []);

  const handleJumpToStage = useCallback(
    (progress: number, relatedPart: HeartPartId | null) => {
      setJumpProgressRequest({ progress, nonce: Date.now() });
      setIsPlaying(false);
      setSelectedPart(relatedPart);
    },
    []
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#060C1A] text-slate-100 lg:h-screen lg:overflow-hidden">
      <TopHeader
        bpm={simulatedBpm}
        phaseName={phaseName}
        isPlaying={isPlaying}
        isSlowMotion={isSlowMotion}
      />

      <main className={`${focus ? "focused" : ""} flex flex-1 flex-col overflow-hidden lg:flex-row`}>
        {/* Spacious Interactive 3D Viewport */}
        <div className="relative isolate overflow-hidden h-[58vh] min-h-[380px] lg:flex-1 bg-[radial-gradient(ellipse_at_center,_rgba(30,58,138,0.18)_0%,_rgba(6,12,26,1)_72%)] lg:h-full">
          <HeartCanvas autoRotate={rotate}
            isPlaying={isPlaying}
            effectiveSpeed={effectiveSpeed}
            viewMode={viewMode}
            showLabels={showLabels}
            selectedPart={selectedPart}
            hoveredPart={hoveredPart}
            activeStageStep={activeStageStep}
            resetCameraCounter={resetCameraCounter}
            restartCounter={restartCounter}
            jumpProgressRequest={jumpProgressRequest}
            onSelectPart={setSelectedPart}
            onHoverPart={setHoveredPart}
            onStageStepChange={setActiveStageStep}
            onPhaseNameChange={setPhaseName}
          />

          
          <div className="absolute right-3 top-3 z-20 flex gap-2">
            <button title="Auto rotate" aria-pressed={rotate} onClick={() => setRotate(!rotate)} className="viewer-tool"><Rotate3D size={18}/></button>
            <button title={focus ? "Show inspector" : "Expand model"} onClick={() => setFocus(!focus)} className="viewer-tool">{focus ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
          </div>
          <div className="pointer-events-none absolute top-3 left-3 z-10 sm:top-4 sm:left-4">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-950/75 px-3 py-1.5 backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full ${
                  activeStage.oxygenState === 'deoxygenated'
                    ? 'bg-blue-500'
                    : activeStage.oxygenState === 'gas-exchange'
                      ? 'bg-purple-400'
                      : 'bg-rose-500'
                }`}
              />
              <span className="font-mono-tech text-[11px] font-semibold text-slate-300">
                {activeStage.step}/15
              </span>
              <span className="text-xs font-semibold text-slate-100">
                {activeStage.shortLabel}
              </span>
            </div>
          </div>
        </div>

        <RightInspectorPanel
          selectedPart={selectedPart}
          activeStageStep={activeStageStep}
          onSelectPart={setSelectedPart}
          onJumpToStage={handleJumpToStage}
        />
      </main>

      <BottomControlBar
        isPlaying={isPlaying}
        isSlowMotion={isSlowMotion}
        speed={speed}
        viewMode={viewMode}
        showLabels={showLabels}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={handleRestart}
        onToggleSlowMotion={() => setIsSlowMotion((s) => !s)}
        onSpeedChange={setSpeed}
        onViewModeChange={setViewMode}
        onToggleLabels={() => setShowLabels((l) => !l)}
        onResetCamera={() => { setRotate(false); setResetCameraCounter((c) => c + 1); }}
      />
    </div>
  );
}

