import { Html } from '@react-three/drei';
import { HEART_PART_LIST } from '../../data/heartData';
import { HeartPartId } from '../../types/heart';

interface AnatomicalLabelsProps {
  visible: boolean;
  selectedPart: HeartPartId | null;
  onSelect: (part: HeartPartId) => void;
}

export function AnatomicalLabels({
  visible,
  selectedPart,
  onSelect,
}: AnatomicalLabelsProps) {
  if (!visible) return null;

  return (
    <group name="anatomical-labels">
      {HEART_PART_LIST.map((part) => {
        const isSelected = selectedPart === part.id;
        const dotColor =
          part.oxygenState === 'deoxygenated'
            ? 'bg-blue-400'
            : 'bg-rose-400';

        return (
          <Html
            key={part.id}
            position={part.labelPosition}
            center
            distanceFactor={8.5}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(part.id);
              }}
              className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'border-amber-300/90 bg-slate-900/95 text-amber-100 shadow-lg shadow-amber-500/25 scale-105'
                  : 'border-slate-600/60 bg-slate-950/80 text-slate-200 hover:border-slate-400 hover:bg-slate-900/95'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${dotColor}`} />
              <span>{part.name}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
