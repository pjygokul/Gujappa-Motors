import React from 'react';
import { Html } from '@react-three/drei';

export function WorkshopHotspots({
  zones,
  visible = true,
  selectedZoneId,
  hoveredZoneId,
  onSelectZone,
}) {
  if (!visible) return null;

  return (
    <group>
      {zones.map((zone) => {
        const isSelected = selectedZoneId === zone.id;
        const isHovered = hoveredZoneId === zone.id;
        const [x, , z] = zone.center;

        return (
          <Html
            key={zone.id}
            position={[x, zone.labelY, z]}
            center
            distanceFactor={38}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone(zone.id);
              }}
              className={`group flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 font-heading text-[8.5px] font-bold uppercase tracking-[0.05em] shadow-sm backdrop-blur-md transition-all duration-200 ${
                isSelected
                  ? 'scale-110 border-white bg-[#F58220] text-white'
                  : isHovered
                  ? 'scale-105 border-[#F58220] bg-[#092D63] text-white'
                  : 'border-white/30 bg-[#092D63]/86 text-white hover:border-[#F58220] hover:bg-[#F58220]'
              }`}
            >
              <span
                className={`rounded-full px-1 py-0.2 text-[8px] ${
                  isSelected ? 'bg-white/25 text-white' : 'bg-[#F58220] text-white'
                }`}
              >
                {zone.number}
              </span>
              <span>{zone.shortName || zone.name}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
