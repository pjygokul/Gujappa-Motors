import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

export function WorkshopNavigation({ zones, groups, selectedZoneId, onSelectZone, open, onToggle }) {
  const [group, setGroup] = useState('all');

  useEffect(() => {
    setGroup('all');
  }, [zones]);

  const filtered =
    group === 'all' ? zones : zones.filter((z) => z.group === group);

  if (!open) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className="absolute left-3 top-3 z-20 inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#092D63]/92 px-3.5 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#F58220]"
      >
        <MapPin className="h-3.5 w-3.5" />
        <span>Zones ({zones.length})</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    );
  }

  return (
    <aside
      aria-label="Workshop zones navigation"
      className="absolute bottom-3 left-3 top-3 z-20 flex w-[268px] flex-col overflow-hidden rounded-xl border border-white/20 bg-white/95 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between border-b border-gujappa-border bg-[#092D63] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#F58220]" />
          <span className="font-heading text-xs font-bold uppercase tracking-[0.12em]">
            Zones ({zones.length})
          </span>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label="Collapse zone menu"
          className="rounded p-1 hover:bg-white/15"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Group filter pills */}
      <div className="flex flex-wrap gap-1.5 border-b border-gujappa-border bg-gujappa-silver/60 p-2.5">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGroup(g.id)}
            className={`rounded px-2 py-1 font-heading text-[9.5px] font-semibold uppercase tracking-[0.06em] transition-colors ${
              group === g.id
                ? 'bg-[#F58220] text-white'
                : 'bg-white text-[#092D63] hover:bg-gujappa-navy-soft'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Zone List */}
      <div className="flex-1 overflow-y-auto p-2">
        {filtered.map((zone) => {
          const isSelected = selectedZoneId === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className={`mb-1 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors ${
                isSelected
                  ? 'bg-[#F58220] text-white shadow-sm'
                  : 'text-[#092D63] hover:bg-gujappa-silver'
              }`}
            >
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 font-heading text-[9px] font-bold ${
                  isSelected ? 'bg-white/25 text-white' : 'bg-[#092D63]/10 text-[#092D63]'
                }`}
              >
                {zone.number}
              </span>
              <span className="truncate text-xs font-semibold">{zone.name}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
