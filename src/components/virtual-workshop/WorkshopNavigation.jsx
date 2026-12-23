import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';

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
        className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#092D63]/92 px-3.5 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#F58220] md:bottom-auto md:top-3"
      >
        <MapPin className="h-3.5 w-3.5 text-[#F58220]" />
        <span>Zones ({zones.length})</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    );
  }

  return (
    <>
      {/* Tap-to-close backdrop on mobile */}
      <div
        onClick={onToggle}
        aria-hidden="true"
        className="absolute inset-0 z-30 bg-[#061D3D]/45 backdrop-blur-[1px] md:hidden"
      />

      <aside
        aria-label="Workshop zones navigation"
        className="absolute bottom-3 left-3 top-3 z-40 flex w-[min(288px,calc(100%-24px))] flex-col overflow-hidden rounded-xl border border-white/20 bg-white/97 shadow-2xl backdrop-blur-md md:z-20 md:w-[268px]"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-gujappa-border bg-[#092D63] px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#F58220]" />
            <span className="font-heading text-xs font-bold uppercase tracking-[0.12em]">
              Zones ({zones.length})
            </span>
          </div>
          <button
            type="button"
            onClick={onToggle}
            aria-label="Close zone menu"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/15 text-white transition-colors hover:bg-[#F58220]"
          >
            <X className="h-4 w-4 md:hidden" />
            <ChevronLeft className="hidden h-4 w-4 md:block" />
          </button>
        </div>

        {/* Group filter pills */}
        <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-gujappa-border bg-gujappa-silver/60 p-2.5">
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
                className={`mb-1 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2.5 text-left transition-colors md:py-2 ${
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
    </>
  );
}
