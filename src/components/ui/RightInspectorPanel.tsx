import { ChevronLeft, ChevronRight, Droplets, HeartPulse } from 'lucide-react';
import {
  CIRCULATION_STAGES,
  HEART_PART_LIST,
  HEART_PARTS,
} from '../../data/heartData';
import { BloodOxygenState, HeartPartId } from '../../types/heart';

interface RightInspectorPanelProps {
  selectedPart: HeartPartId | null;
  activeStageStep: number;
  onSelectPart: (part: HeartPartId) => void;
  onJumpToStage: (progress: number, relatedPart: HeartPartId | null) => void;
}

function OxygenBadge({ state }: { state: BloodOxygenState }) {
  if (state === 'deoxygenated') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
        Oxygen-Poor
      </span>
    );
  }
  if (state === 'gas-exchange') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-medium text-purple-300">
        <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
        Gas Exchange
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
      <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
      Oxygen-Rich
    </span>
  );
}

export function RightInspectorPanel({
  selectedPart,
  activeStageStep,
  onSelectPart,
  onJumpToStage,
}: RightInspectorPanelProps) {
  const partInfo = selectedPart ? HEART_PARTS[selectedPart] : null;
  const currentStage =
    CIRCULATION_STAGES.find((s) => s.step === activeStageStep) ??
    CIRCULATION_STAGES[0];

  const stepByOffset = (offset: number) => {
    const nextIdx =
      (currentStage.step - 1 + offset + CIRCULATION_STAGES.length) %
      CIRCULATION_STAGES.length;
    const target = CIRCULATION_STAGES[nextIdx];
    const midProgress = (target.progressRange[0] + target.progressRange[1]) / 2;
    onJumpToStage(midProgress, target.relatedPart);
  };

  return (
    <aside className="z-10 flex w-full flex-col justify-between gap-4 overflow-y-auto border-t border-slate-800/80 bg-[#081124]/90 p-5 backdrop-blur-md lg:h-full lg:w-[360px] lg:shrink-0 lg:border-t-0 lg:border-l xl:w-[380px]">
      <div className="flex flex-col gap-4">
        {/* Selected Heart Part */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <HeartPulse className="h-3.5 w-3.5 text-rose-400" />
              <span>Heart Structure</span>
            </div>
            <select
              aria-label="Select heart structure"
              value={selectedPart ?? ''}
              onChange={(e) => {
                if (e.target.value) onSelectPart(e.target.value as HeartPartId);
              }}
              className="cursor-pointer rounded-lg border border-slate-700/80 bg-slate-950/90 px-2 py-1 text-[11px] font-medium text-slate-200 outline-none focus:border-sky-400"
            >
              <option value="" disabled>
                Choose part...
              </option>
              {HEART_PART_LIST.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {partInfo ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-slate-50">
                  {partInfo.name}
                </h2>
                <OxygenBadge state={partInfo.oxygenState} />
              </div>

              <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                <p>
                  {partInfo.description}
                </p>
                <p>
                  {partInfo.functionText}
                </p>
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-700/70 bg-slate-950/40 p-3.5 text-xs leading-relaxed text-slate-400">
              Select a heart structure.
            </p>
          )}
        </section>

        {/* Current Blood Circulation Stage */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <Droplets className="h-3.5 w-3.5 text-sky-400" />
              <span>Circulation Stage</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepByOffset(-1)}
                className="cursor-pointer rounded-md border border-slate-700/80 bg-slate-950/80 p-1 text-slate-300 transition hover:border-slate-500 hover:text-white"
                title="Previous stage"
                aria-label="Previous circulation stage"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-tech min-w-[48px] text-center text-[11px] font-semibold text-slate-200">
                {currentStage.step} / 15
              </span>
              <button
                type="button"
                onClick={() => stepByOffset(1)}
                className="cursor-pointer rounded-md border border-slate-700/80 bg-slate-950/80 p-1 text-slate-300 transition hover:border-slate-500 hover:text-white"
                title="Next stage"
                aria-label="Next circulation stage"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div
            className={`rounded-xl border p-3.5 transition-colors ${
              currentStage.oxygenState === 'deoxygenated'
                ? 'border-blue-500/40 bg-blue-950/35'
                : currentStage.oxygenState === 'gas-exchange'
                  ? 'border-purple-500/40 bg-purple-950/35'
                  : 'border-rose-500/40 bg-rose-950/35'
            }`}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-50">
                {currentStage.step}. {currentStage.title}
              </h3>
              <OxygenBadge state={currentStage.oxygenState} />
            </div>
            <p className="text-xs leading-relaxed text-slate-200/95">
              {currentStage.explanation}
            </p>
          </div>

          {/* Compact 15-stage progress bar */}
          <div
            className="mt-3 flex items-center gap-1"
            role="group"
            aria-label="15-stage blood circulation progress"
          >
            {CIRCULATION_STAGES.map((stage) => {
              const isActive = stage.step === currentStage.step;
              const isDone = stage.step < currentStage.step;
              const midProgress =
                (stage.progressRange[0] + stage.progressRange[1]) / 2;

              const colorClass =
                stage.oxygenState === 'deoxygenated'
                  ? isActive
                    ? 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.9)]'
                    : isDone
                      ? 'bg-blue-500/65'
                      : 'bg-slate-700/80 hover:bg-blue-500/40'
                  : stage.oxygenState === 'gas-exchange'
                    ? isActive
                      ? 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.9)]'
                      : isDone
                        ? 'bg-purple-500/65'
                        : 'bg-slate-700/80 hover:bg-purple-500/40'
                    : isActive
                      ? 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)]'
                      : isDone
                        ? 'bg-rose-500/65'
                        : 'bg-slate-700/80 hover:bg-rose-500/40';

              return (
                <button
                  key={stage.step}
                  type="button"
                  title={`${stage.step}. ${stage.title}`}
                  onClick={() => onJumpToStage(midProgress, stage.relatedPart)}
                  className={`h-2 flex-1 cursor-pointer rounded-full transition-all ${colorClass} ${
                    isActive ? 'scale-y-125' : ''
                  }`}
                />
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
