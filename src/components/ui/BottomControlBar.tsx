import {
  Eye,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Tag,
  Timer,
} from 'lucide-react';
import { ViewMode } from '../../types/heart';

interface BottomControlBarProps {
  isPlaying: boolean;
  isSlowMotion: boolean;
  speed: number;
  viewMode: ViewMode;
  showLabels: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  onToggleSlowMotion: () => void;
  onSpeedChange: (speed: number) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onToggleLabels: () => void;
  onResetCamera: () => void;
}

export function BottomControlBar({
  isPlaying,
  isSlowMotion,
  speed,
  viewMode,
  showLabels,
  onTogglePlay,
  onRestart,
  onToggleSlowMotion,
  onSpeedChange,
  onViewModeChange,
  onToggleLabels,
  onResetCamera,
}: BottomControlBarProps) {
  return (
    <footer className="relative z-20 border-t border-slate-800/80 bg-[#081021]/95 px-4 py-2.5 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Playback & Slow Motion */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-md shadow-sky-500/20 transition hover:bg-sky-400 active:scale-[0.98]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 fill-current" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Play
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            title="Restart blood circulation from Stage 1 (Body)"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>

          <button
            type="button"
            onClick={onToggleSlowMotion}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              isSlowMotion
                ? 'border-amber-400/70 bg-amber-500/20 text-amber-200 shadow-sm shadow-amber-500/15'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-slate-100'
            }`}
            title="Toggle slow-motion mode to study valve motion and flow"
          >
            <Timer className="h-3.5 w-3.5" />
            Slow Motion
          </button>
        </div>

        {/* Center: Speed Slider */}
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5">
          <Gauge className="h-3.5 w-3.5 text-sky-400" />
          <label
            htmlFor="speed-control"
            className="text-xs font-medium text-slate-300"
          >
            Speed
          </label>
          <input
            id="speed-control"
            type="range"
            min={0.25}
            max={2.5}
            step={0.05}
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="medical-slider w-24 sm:w-32"
          />
          <span className="font-mono-tech w-11 text-right text-xs font-semibold text-sky-300">
            {speed.toFixed(2).replace(/\.00$/, '.0')}x
          </span>
        </div>

        {/* Right: View Mode, Labels, Reset Camera */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Segmented Selector */}
          <div
            role="group"
            aria-label="Heart view mode"
            className="inline-flex rounded-xl border border-slate-700/80 bg-slate-900 p-0.5"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('external')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                viewMode === 'external'
                  ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              External
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('internal')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                viewMode === 'internal'
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Internal
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleLabels}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              showLabels
                ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-slate-100'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            {showLabels ? 'Hide Labels' : 'Show Labels'}
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            title="Reset 3D camera to default angle"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Reset Camera
          </button>
        </div>
      </div>
    </footer>
  );
}
