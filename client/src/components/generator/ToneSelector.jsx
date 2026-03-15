import React from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';

const TONES = [
  { id: 'formal', label: 'Formal & Professional', icon: '👔', description: 'Best for executives and traditional industries.' },
  { id: 'conversational', label: 'Conversational', icon: '🗣️', description: 'Friendly and approachable, great for networking.' },
  { id: 'bold', label: 'Bold & Direct', icon: '⚡', description: 'Short, punchy, gets straight to the point.' },
  { id: 'empathetic', label: 'Empathetic & Soft', icon: '🤝', description: 'Focuses on their problems and shows understanding.' },
  { id: 'humorous', label: 'Humorous & Witty', icon: '😄', description: 'Uses light humor to stand out in the inbox.' },
];

export function ToneSelector({ selectedTone, onChange }) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-300">Tone & Style</label>
      <Tooltip.Provider delayDuration={300}>
        <div className="flex flex-wrap gap-2">
          {TONES.map((tone) => {
            const isSelected = selectedTone === tone.id;
            return (
              <Tooltip.Root key={tone.id}>
                <Tooltip.Trigger asChild>
                  <button
                    type="button"
                    onClick={() => onChange(tone.id)}
                    className={`
                      relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                      focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900
                      ${isSelected 
                        ? 'bg-indigo-500 text-white shadow-indigo border border-indigo-400' 
                        : 'bg-slate-800/50 text-slate-300 border border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                      }
                    `}
                  >
                    <span>{tone.icon}</span>
                    <span>{tone.label}</span>
                    {isSelected && (
                      <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/20 pointer-events-none" />
                    )}
                  </button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    className="z-50 max-w-xs px-3 py-2 text-sm text-slate-200 bg-slate-800 border border-slate-700 rounded-lg shadow-xl animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2"
                    sideOffset={5}
                  >
                    {tone.description}
                    <Tooltip.Arrow className="fill-slate-800" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            );
          })}
        </div>
      </Tooltip.Provider>
    </div>
  );
}
