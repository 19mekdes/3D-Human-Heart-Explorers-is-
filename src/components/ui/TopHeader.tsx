import { Activity } from 'lucide-react';
import { CardiacCycleState } from '../../utils/cardiacMath';

interface TopHeaderProps {
  bpm: number;
  phaseName: CardiacCycleState['phaseName'];
  isPlaying: boolean;
  isSlowMotion: boolean;
}

export function TopHeader({
  bpm,
  phaseName,
  isPlaying,
  isSlowMotion,
}: TopHeaderProps) {
  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#081021]/90 px-4 py-2.5 backdrop-blur-md sm:px-6">
      {/* Logo + Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-gradient-to-br from-rose-500/20 via-rose-600/10 to-blue-500/20">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M12 20.5C12 20.5 4.2 15.3 3.2 9.5C2.5 5.6 5.4 3 8.6 3C10.5 3 11.7 4 12 4.8C12.3 4 13.5 3 15.4 3C18.6 3 21.5 5.6 20.8 9.5C19.8 15.3 12 20.5 12 20.5Z"
              className="fill-rose-500/25 stroke-rose-400"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M5.5 11.2H8.4L9.8 8.3L12 14.3L13.7 10.1L15.1 11.2H18.5"
              className="stroke-sky-300"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-base font-bold tracking-tight text-slate-50 sm:text-lg">
            3D Heart Explorer
          </h1>
        </div>
      </div>

      {/* Minimal Legend + Simulated Heart Rate */}
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs md:flex">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            Oxygen-poor
          </span>
          <span className="h-3 w-px bg-slate-700" />
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            Oxygen-rich
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/80 px-3 py-1.5">
          <Activity
            className={`h-4 w-4 ${
              isPlaying ? 'animate-pulse text-rose-400' : 'text-slate-500'
            }`}
          />
          <span className="font-mono-tech text-sm font-semibold text-slate-100">
            {isPlaying ? bpm : 0}
          </span>
          <span className="text-[11px] text-slate-400">BPM</span>
          <span className="hidden h-3 w-px bg-slate-700 sm:inline-block" />
          <span className="hidden text-[11px] font-medium text-sky-300 sm:inline-block">
            {isPlaying ? phaseName : 'Paused'}
          </span>
          {isSlowMotion && (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
              SLOW
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
