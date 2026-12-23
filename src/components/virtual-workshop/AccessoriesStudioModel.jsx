import React, { useMemo } from 'react';
import { ACCESSORIES_STUDIO_ZONES } from '../../data/accessoriesStudioZones';
import { AnimatedPerson, WalkingPerson } from './AnimatedPeople';
import {
  createConcreteTexture,
  createEpoxyTexture,
  createAsphaltTexture,
  createSignboardTexture,
} from '../../utils/workshopTextures';

const NAVY = '#092D63';
const ORANGE = '#F58220';
const COMPOUND = '#334155'; // Distinct dark architectural cap for solid compound walls
const DARK = '#1E293B';

/**
 * Low-poly realistic vehicle.
 *   rotationY = 0            -> faces SOUTH (+Z)
 *   rotationY = Math.PI      -> faces NORTH (-Z)
 *   rotationY = Math.PI / 2  -> faces EAST  (+X)
 *   rotationY = -Math.PI / 2 -> faces WEST  (-X)
 */
function Vehicle({ position = [0, 0, 0], rotation = [0, 0, 0], color = '#1E293B', type = 'sedan' }) {
  const specs = {
    sedan: { w: 1.62, l: 3.75, bodyH: 0.52, cabW: 1.38, cabL: 1.85, cabH: 0.48, cabZ: -0.06 },
    suv: { w: 1.74, l: 3.95, bodyH: 0.64, cabW: 1.5, cabL: 2.35, cabH: 0.54, cabZ: -0.15 },
    hatchback: { w: 1.52, l: 3.25, bodyH: 0.5, cabW: 1.32, cabL: 1.88, cabH: 0.48, cabZ: -0.18 },
  }[type] || { w: 1.62, l: 3.75, bodyH: 0.52, cabW: 1.38, cabL: 1.85, cabH: 0.48, cabZ: -0.06 };

  const wheelY = 0.3;
  const bodyY = wheelY + specs.bodyH * 0.5 + 0.06;
  const cabY = bodyY + specs.bodyH * 0.5 + specs.cabH * 0.44;
  const wheelX = specs.w * 0.46;
  const wheelZ = specs.l * 0.3;

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, bodyY, 0]} castShadow receiveShadow>
        <boxGeometry args={[specs.w, specs.bodyH, specs.l]} />
        <meshStandardMaterial color={color} metalness={0.62} roughness={0.22} />
      </mesh>
      <mesh position={[0, cabY, specs.cabZ]} castShadow receiveShadow>
        <boxGeometry args={[specs.cabW, specs.cabH, specs.cabL]} />
        <meshStandardMaterial color={color} metalness={0.62} roughness={0.22} />
      </mesh>
      <mesh position={[0, cabY - 0.01, specs.cabZ]}>
        <boxGeometry args={[specs.cabW + 0.03, specs.cabH * 0.72, specs.cabL * 0.92]} />
        <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.1} />
      </mesh>
      {/* Headlights (+Z front) */}
      <mesh position={[-specs.w * 0.32, bodyY + 0.05, specs.l * 0.5 + 0.01]}>
        <boxGeometry args={[0.32, 0.11, 0.04]} />
        <meshStandardMaterial color="#F8FAFC" emissive="#FFFBEB" emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[specs.w * 0.32, bodyY + 0.05, specs.l * 0.5 + 0.01]}>
        <boxGeometry args={[0.32, 0.11, 0.04]} />
        <meshStandardMaterial color="#F8FAFC" emissive="#FFFBEB" emissiveIntensity={0.65} />
      </mesh>
      {/* Taillights (-Z rear) */}
      <mesh position={[-specs.w * 0.32, bodyY + 0.05, -specs.l * 0.5 - 0.01]}>
        <boxGeometry args={[0.34, 0.11, 0.04]} />
        <meshStandardMaterial color="#DC2626" emissive="#EF4444" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[specs.w * 0.32, bodyY + 0.05, -specs.l * 0.5 - 0.01]}>
        <boxGeometry args={[0.34, 0.11, 0.04]} />
        <meshStandardMaterial color="#DC2626" emissive="#EF4444" emissiveIntensity={0.5} />
      </mesh>
      {[
        [-wheelX, wheelZ],
        [wheelX, wheelZ],
        [-wheelX, -wheelZ],
        [wheelX, -wheelZ],
      ].map(([wx, wz], idx) => (
        <group key={idx} position={[wx, wheelY, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 14]} />
            <meshStandardMaterial color="#171C25" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.18, 0.18, 0.22, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Regular interior divider wall (kept only where solid privacy/structural wall is needed). */
function Wall({ position, size, color = '#CBD5E1', height = 3.2 }) {
  return (
    <mesh position={[position[0], height / 2, position[1]]} castShadow receiveShadow>
      <boxGeometry args={[size[0], height, size[1]]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}

/**
 * Architectural aluminum-framed tempered glass interior partition
 * for clean visual separation between workshop & showroom sections.
 */
function GlassPartition({ position, size, height = 3.0 }) {
  const isHorizontal = size[0] >= size[1];
  const length = isHorizontal ? size[0] : size[1];
  const glassThickness = 0.08;
  const frameThick = 0.14;
  const mullionCount = Math.max(2, Math.floor(length / 4.2));

  return (
    <group
      position={[position[0], 0, position[1]]}
      rotation={[0, isHorizontal ? 0 : Math.PI / 2, 0]}
    >
      {/* Translucent tempered glass pane */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[length - 0.1, height - 0.28, glassThickness]} />
        <meshStandardMaterial
          color="#BAE6FD"
          transparent
          opacity={0.34}
          metalness={0.35}
          roughness={0.08}
          depthWrite={false}
        />
      </mesh>

      {/* Bottom slim curb sill */}
      <mesh position={[0, 0.11, 0]} castShadow>
        <boxGeometry args={[length, 0.22, frameThick + 0.04]} />
        <meshStandardMaterial color={NAVY} metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Top transom frame bar */}
      <mesh position={[0, height - 0.08, 0]} castShadow>
        <boxGeometry args={[length, 0.16, frameThick + 0.02]} />
        <meshStandardMaterial color={NAVY} metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Subtle vertical aluminum mullions */}
      {Array.from({ length: mullionCount + 1 }).map((_, idx) => {
        const mx = -length / 2 + (idx / mullionCount) * length;
        return (
          <mesh key={idx} position={[mx, height / 2, 0]}>
            <boxGeometry args={[0.09, height, frameThick]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Solid double-line compound boundary wall (NO ENTRY — capped in navy/slate). */
function CompoundWall({ position, size, height = 3.6 }) {
  return (
    <group position={[position[0], 0, position[1]]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size[0], height, size[1]]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.75} />
      </mesh>
      {/* Distinct thick compound coping cap matching the blueprint double line */}
      <mesh position={[0, height + 0.12, 0]} castShadow>
        <boxGeometry args={[size[0] + 0.12, 0.24, size[1] + 0.12]} />
        <meshStandardMaterial color={NAVY} roughness={0.45} />
      </mesh>
      <mesh position={[0, height - 0.16, 0]}>
        <boxGeometry args={[size[0] + 0.08, 0.16, size[1] + 0.08]} />
        <meshStandardMaterial color={ORANGE} roughness={0.4} />
      </mesh>
    </group>
  );
}

function InteractivePad({ zone, isSelected, isHovered, onSelect, onHover }) {
  const [cx, , cz] = zone.center;
  const [w, d] = zone.size;

  return (
    <group position={[cx, 0.032, cz]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(zone.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(zone.id);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
        receiveShadow
      >
        <planeGeometry args={[w - 0.1, d - 0.1]} />
        <meshStandardMaterial
          color={isSelected ? ORANGE : isHovered ? '#3B82F6' : zone.color}
          transparent
          opacity={isSelected ? 0.36 : isHovered ? 0.24 : 0.24}
          roughness={0.8}
        />
      </mesh>

      {(isSelected || isHovered) && (
        <group position={[0, 0.06, 0]}>
          <mesh position={[0, 0, d / 2 - 0.08]}>
            <boxGeometry args={[w, 0.16, 0.28]} />
            <meshStandardMaterial color={isSelected ? ORANGE : '#2563EB'} />
          </mesh>
          <mesh position={[0, 0, -d / 2 + 0.08]}>
            <boxGeometry args={[w, 0.16, 0.28]} />
            <meshStandardMaterial color={isSelected ? ORANGE : '#2563EB'} />
          </mesh>
          <mesh position={[-w / 2 + 0.08, 0, 0]}>
            <boxGeometry args={[0.28, 0.16, d]} />
            <meshStandardMaterial color={isSelected ? ORANGE : '#2563EB'} />
          </mesh>
          <mesh position={[w / 2 - 0.08, 0, 0]}>
            <boxGeometry args={[0.28, 0.16, d]} />
            <meshStandardMaterial color={isSelected ? ORANGE : '#2563EB'} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** Refined Nano Ceramic & Polishing studio (slate-blue glossy floor + bright LED bars). */
function CeramicLedStudio({ position, width, depth, carColor, hasNorthGlassDoor = false }) {
  return (
    <group position={position}>
      {/* Glossy slate-charcoal detailing floor (brighter so cars pop clearly) */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width - 0.35, depth - 0.35]} />
        <meshStandardMaterial color="#334155" roughness={0.22} metalness={0.45} />
      </mesh>

      {/* Overhead LED light strips */}
      {[-width * 0.26, 0, width * 0.26].map((lx) => (
        <mesh key={lx} position={[lx, 3.35, 0]}>
          <boxGeometry args={[0.22, 0.1, depth - 1.1]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1.6} />
        </mesh>
      ))}
      <mesh position={[0, 3.4, -depth / 2 + 0.15]}>
        <boxGeometry args={[width, 0.28, 0.2]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>

      {/* Glass Door along NORTH wall separating Delivery corridor from Studio Bay 2 */}
      {hasNorthGlassDoor && (
        <group position={[0, 0, -depth / 2]}>
          <mesh position={[0, 1.55, 0]}>
            <boxGeometry args={[width * 0.68, 3.1, 0.14]} />
            <meshStandardMaterial color="#93C5FD" transparent opacity={0.48} metalness={0.45} roughness={0.1} />
          </mesh>
          <mesh position={[-width * 0.34, 1.55, 0]}>
            <boxGeometry args={[0.2, 3.1, 0.22]} />
            <meshStandardMaterial color={NAVY} />
          </mesh>
          <mesh position={[width * 0.34, 1.55, 0]}>
            <boxGeometry args={[0.2, 3.1, 0.22]} />
            <meshStandardMaterial color={NAVY} />
          </mesh>
        </group>
      )}

      {/* Car facing NORTH (-Z, matching upside-down 180° label direction) */}
      <Vehicle position={[0, 0.04, 0.2]} rotation={[0, Math.PI, 0]} color={carColor} type="sedan" />
    </group>
  );
}

export function AccessoriesStudioModel({
  selectedZoneId,
  hoveredZoneId,
  onSelectZone,
  onHoverZone,
  showRoof = false,
  embedded = false,
}) {
  const concreteTex = useMemo(() => createConcreteTexture(12, 12), []);
  const epoxyTex = useMemo(() => createEpoxyTexture('#E2E8F0', '#94A3B8', 8, 4), []);
  const roadTex = useMemo(() => createAsphaltTexture(12, 1), []);
  const southRoadTex = useMemo(() => createAsphaltTexture(10, 1), []);
  const accSign = useMemo(
    () => createSignboardTexture('GUJAPPA ACCESSORIES', 'Showroom & Fitting Studio', NAVY, ORANGE),
    []
  );
  const entrySign = useMemo(
    () => createSignboardTexture('ENTRY GATE', 'Road Access', NAVY, ORANGE),
    []
  );
  const washSign = useMemo(
    () => createSignboardTexture('CAR WASH & CLEANING', 'Express Care Wing', NAVY, ORANGE),
    []
  );

  return (
    <group>
      {/* Surrounding ground & roads (hidden when mounted inside Master Map) */}
      {!embedded && (
        <>
          <mesh position={[0, -0.04, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[124, 104]} />
            <meshStandardMaterial color="#E5EBF2" roughness={0.95} />
          </mesh>
          <mesh position={[29.2, 0.01, 2]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
            <planeGeometry args={[76, 7.6]} />
            <meshStandardMaterial map={roadTex} roughness={0.9} />
          </mesh>
          <mesh position={[-2, 0.012, 30.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[66, 6.4]} />
            <meshStandardMaterial map={southRoadTex} roughness={0.9} />
          </mesh>
          <mesh position={[25.8, 0.009, 27.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[7.0, 24, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#2B3340" roughness={0.92} />
          </mesh>
        </>
      )}

      {/* Main plot concrete apron */}
      <mesh position={[-1, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 58]} />
        <meshStandardMaterial map={concreteTex} roughness={0.86} />
      </mesh>

      {/* North Building Epoxy Floor */}
      <mesh position={[-2, 0.018, -15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 22]} />
        <meshStandardMaterial map={epoxyTex} roughness={0.38} metalness={0.14} />
      </mesh>

      {/* Interactive Blueprint Floor Pads */}
      {ACCESSORIES_STUDIO_ZONES.map((zone) => (
        <InteractivePad
          key={zone.id}
          zone={zone}
          isSelected={selectedZoneId === zone.id}
          isHovered={hoveredZoneId === zone.id}
          onSelect={onSelectZone}
          onHover={onHoverZone}
        />
      ))}

      {/* ============================================================
          NORTH BUILDING: ACCESSORIES & NANO CERAMIC (X -26..+22, Z -26..-4)
          SOLID COMPOUND WALL along South (-4), West (-26), North (-26), and closed East segments
          ONLY ENTRY: East portal at Z = -16..-10.5
      ============================================================ */}
      <CompoundWall position={[-2, -26]} size={[48.6, 0.5]} height={3.6} />
      <CompoundWall position={[-26, -15]} size={[0.5, 22.6]} height={3.6} />
      {/* SOUTH DOUBLE-LINE COMPOUND WALL — SOLID, NO ENTRY */}
      <CompoundWall position={[-2, -4]} size={[48.6, 0.55]} height={2.4} />
      {/* East boundary CLOSED above & below Entry */}
      <CompoundWall position={[22, -21]} size={[0.45, 10.2]} height={3.4} />
      <CompoundWall position={[22, -7.25]} size={[0.45, 6.7]} height={3.2} />

      {/* Interior Glass Section Separations (North Building) */}
      <GlassPartition position={[-2, -16]} size={[48, 0.16]} height={3.0} />
      <GlassPartition position={[-10.5, -10.5]} size={[17, 0.16]} height={1.45} />
      <GlassPartition position={[3, -10.5]} size={[10, 0.16]} height={3.0} />
      <GlassPartition position={[-19, -15]} size={[0.16, 22]} height={3.0} />
      <GlassPartition position={[-13, -21]} size={[0.16, 10]} height={3.0} />
      <GlassPartition position={[-7.5, -21]} size={[0.16, 10]} height={3.0} />
      <GlassPartition position={[8, -21]} size={[0.16, 10]} height={3.0} />
      <GlassPartition position={[-2, -7.25]} size={[0.16, 6.5]} height={3.2} />
      <GlassPartition position={[8, -7.25]} size={[0.16, 6.5]} height={3.2} />

      {/* Accessories Signboard facing Pudukkottai – Madurai Road */}
      <mesh position={[22.35, 3.6, -21]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[9.2, 1.5]} />
        <meshStandardMaterial map={accSign} />
      </mesh>

      {/* North Building ENTRY Portal (X +22..+25.4, Z -16..-10.5) */}
      <group position={[23.7, 0, -13.25]}>
        <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.4, 5.5]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.8} />
        </mesh>
        <mesh position={[1.55, 1.9, -2.5]} castShadow>
          <boxGeometry args={[0.32, 3.8, 0.32]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        <mesh position={[1.55, 1.9, 2.5]} castShadow>
          <boxGeometry args={[0.32, 3.8, 0.32]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        <mesh position={[1.55, 3.8, 0]} castShadow>
          <boxGeometry args={[0.42, 0.72, 5.4]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <mesh position={[1.8, 3.8, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 0.68]} />
          <meshStandardMaterial map={entrySign} />
        </mesh>
      </group>

      {/* Showroom & Lounge Furniture */}
      <mesh position={[0.25, 0.52, -21]} castShadow>
        <boxGeometry args={[6.2, 0.96, 2.1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
      <mesh position={[15, 0.45, -22.5]} castShadow>
        <boxGeometry args={[5.2, 0.85, 1.25]} />
        <meshStandardMaterial color={NAVY} />
      </mesh>
      <mesh position={[15, 0.32, -19.5]} castShadow>
        <boxGeometry args={[3.2, 0.46, 1.35]} />
        <meshStandardMaterial color="#D6C4A6" />
      </mesh>

      {/* Leather Inventory & Seat Fitting Rolls + Workbench */}
      {[-14, -10, -6].map((lz) => (
        <mesh key={lz} position={[-22.5, 0.95, lz]} castShadow>
          <boxGeometry args={[4.0, 1.9, 1.1]} />
          <meshStandardMaterial color="#92400E" roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[-22.5, 0.5, -12]} castShadow>
        <boxGeometry args={[4.6, 0.9, 1.2]} />
        <meshStandardMaterial color={ORANGE} roughness={0.5} />
      </mesh>

      {/* Corridor Vehicles — East/West along upright Car Fitting & Delivery labels */}
      <Vehicle position={[-9, 0, -13.25]} rotation={[0, -Math.PI / 2, 0]} color="#092D63" type="sedan" />
      <Vehicle position={[14, 0, -13.25]} rotation={[0, Math.PI / 2, 0]} color="#FFFFFF" type="suv" />

      {/* 5-Bay Car Fitting Area — 5 cars neatly inside bay, facing NORTH (-Z) */}
      {[-17.1, -13.8, -10.5, -7.2, -3.9].map((fx, i) => (
        <Vehicle
          key={`fit-${i}`}
          position={[fx, 0, -7.0]}
          rotation={[0, Math.PI, 0]}
          color={['#1E293B', '#E2E8F0', '#092D63', '#DC2626', '#64748B'][i]}
          type="hatchback"
        />
      ))}

      {/* Two LED Ceramic & Polishing Studios — bright slate floor, cars facing NORTH (-Z) */}
      <CeramicLedStudio position={[3, 0, -7.25]} width={9.6} depth={6.1} carColor="#E2E8F0" />
      <CeramicLedStudio
        position={[15, 0, -7.25]}
        width={13.6}
        depth={6.1}
        carColor="#60A5FA"
        hasNorthGlassDoor
      />

      {showRoof && (
        <mesh position={[-2, 4.1, -15]}>
          <boxGeometry args={[48.2, 0.2, 22.2]} />
          <meshStandardMaterial color="#E2E8F0" transparent opacity={0.32} />
        </mesh>
      )}

      {/* ============================================================
          SOUTH BUILDING: CAR WASH, CLEANING & BIKE (X -20..+22, Z +8..+26)
          DOUBLE-LINE COMPOUND WALLS: North (+8), South (+26), West (-20), East lower (+21..+26)
          ONLY ENTRY: East portal at Z = +8..+21
      ============================================================ */}
      {/* NORTH DOUBLE-LINE COMPOUND WALL — SOLID, NO ENTRY */}
      <CompoundWall position={[1, 8]} size={[42.6, 0.55]} height={2.8} />
      {/* SOUTH DOUBLE-LINE COMPOUND WALL — SOLID, NO ENTRY */}
      <CompoundWall position={[1, 26]} size={[42.6, 0.55]} height={2.2} />
      {/* WEST DOUBLE-LINE COMPOUND WALL */}
      <CompoundWall position={[-20, 17]} size={[0.5, 18.6]} height={3.0} />
      {/* East closed wall along Car Cleaning 5 Bays (Z +21..+26) */}
      <CompoundWall position={[22, 23.5]} size={[0.45, 5.4]} height={2.4} />

      {/* Interior Glass Section Separations (South Building) */}
      <GlassPartition position={[1, 21]} size={[42, 0.16]} height={2.1} />
      {/* Shortened wash-bay glass splash divider matching open east side in blueprint */}
      <GlassPartition position={[-15.6, 14.5]} size={[8.6, 0.16]} height={2.6} />
      {/* Glass splash divider between Car Wash Bays and Car Cleaning Area */}
      <GlassPartition position={[-9, 14.5]} size={[0.16, 13]} height={2.8} />
      {/* Bottom row glass separators */}
      <GlassPartition position={[-14, 23.5]} size={[0.16, 5]} height={2.2} />
      <GlassPartition position={[-8, 23.5]} size={[0.16, 5]} height={2.2} />
      <GlassPartition position={[-2, 23.5]} size={[0.16, 5]} height={2.2} />

      {/* South Wing Entry Signboard */}
      <mesh position={[23.7, 5.05, 14.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[8.5, 1.35]} />
        <meshStandardMaterial map={washSign} />
      </mesh>

      {/* Dedicated South Wing ENTRY Portal (X +22..+25.4, Z +8..+21) */}
      <group position={[23.7, 0, 14.5]}>
        <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.4, 13]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.8} />
        </mesh>
        <mesh position={[1.55, 2.0, -6.2]} castShadow>
          <boxGeometry args={[0.36, 4.0, 0.36]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        <mesh position={[1.55, 2.0, 6.2]} castShadow>
          <boxGeometry args={[0.36, 4.0, 0.36]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        <mesh position={[1.55, 4.0, 0]} castShadow>
          <boxGeometry args={[0.45, 0.78, 12.8]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <mesh position={[1.82, 4.0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[6.4, 0.72]} />
          <meshStandardMaterial map={entrySign} />
        </mesh>
      </group>

      {/* Car Wash Bays (2+2) — centered cleanly inside each bay, facing EAST (+X) */}
      <Vehicle position={[-15.6, 0, 10.2]} rotation={[0, Math.PI / 2, 0]} color="#E2E8F0" type="hatchback" />
      <Vehicle position={[-15.6, 0, 12.5]} rotation={[0, Math.PI / 2, 0]} color="#092D63" type="sedan" />
      <Vehicle position={[-15.6, 0, 16.5]} rotation={[0, Math.PI / 2, 0]} color="#1E293B" type="suv" />
      <Vehicle position={[-15.6, 0, 18.9]} rotation={[0, Math.PI / 2, 0]} color="#64748B" type="hatchback" />

      {/* Main Car Cleaning Area — cars oriented horizontally inside open bay */}
      <Vehicle position={[2, 0, 12.4]} rotation={[0, Math.PI / 2, 0]} color="#FFFFFF" type="suv" />
      <Vehicle position={[12, 0, 12.4]} rotation={[0, -Math.PI / 2, 0]} color="#092D63" type="sedan" />
      <Vehicle position={[7, 0, 17.6]} rotation={[0, Math.PI / 2, 0]} color="#CBD5E1" type="sedan" />

      {/* 5-Bay Car Cleaning Area — 5 cars cleanly inside bay, facing NORTH (-Z), compound wall behind */}
      {[1, 5.4, 9.8, 14.2, 18.6].map((cx, i) => (
        <Vehicle
          key={`cln5-${i}`}
          position={[cx, 0, 23.4]}
          rotation={[0, Math.PI, 0]}
          color={['#0F172A', '#E2E8F0', '#1D4ED8', '#64748B', '#FFFFFF'][i]}
          type="hatchback"
        />
      ))}

      {/* ============================================================
          LIVE ANIMATED TECHNICIANS, ADVISORS & CUSTOMERS
      ============================================================ */}
      {/* Car Fitting 5 Bays installers */}
      <AnimatedPerson position={[-17.1, 0, -9.2]} rotationY={0} role="worker" action="wrench" phase={0.3} />
      <AnimatedPerson position={[-10.5, 0, -9.2]} rotationY={0} role="worker" action="inspect" phase={1.2} />
      <AnimatedPerson position={[-3.9, 0, -9.2]} rotationY={0} role="worker" action="wrench" phase={2.1} />

      {/* Leather Inventory & Seat Fitting specialist */}
      <AnimatedPerson position={[-20.8, 0, -12.0]} rotationY={-Math.PI / 2} role="worker" action="polish" phase={0.5} />

      {/* Glass Tint & Stickering crew */}
      <AnimatedPerson position={[-16, 0, -18.5]} rotationY={Math.PI} role="worker" action="polish" phase={0.8} />
      <AnimatedPerson position={[-10.25, 0, -18.5]} rotationY={Math.PI} role="worker" action="polish" phase={1.7} />

      {/* Ceramic & Polishing LED Studio detailers buffing cars */}
      <AnimatedPerson position={[3.0, 0, -9.1]} rotationY={0} role="worker" action="polish" shirtColor="#171C25" phase={0.1} />
      <AnimatedPerson position={[13.8, 0, -9.1]} rotationY={0} role="worker" action="polish" shirtColor="#171C25" phase={1.4} />
      <AnimatedPerson position={[16.2, 0, -5.6]} rotationY={Math.PI} role="worker" action="spray" shirtColor="#171C25" phase={2.2} />

      {/* Showroom & Customer Lounge: advisor + seated waiting customers */}
      <AnimatedPerson position={[0.25, 0, -19.2]} rotationY={0} role="advisor" action="handover" phase={0.4} />
      <AnimatedPerson position={[13.6, 0, -21.8]} rotationY={0} role="customer" action="seated" shirtColor="#2563EB" phase={0.7} />
      <AnimatedPerson position={[16.4, 0, -21.8]} rotationY={0} role="customer" action="seated" shirtColor="#EC4899" phase={1.9} />

      {/* Car Wash (2+2) & Cleaning Crew spraying & polishing */}
      <AnimatedPerson position={[-13.0, 0, 10.2]} rotationY={-Math.PI / 2} role="worker" action="wash" phase={0.2} />
      <AnimatedPerson position={[-13.0, 0, 16.5]} rotationY={-Math.PI / 2} role="worker" action="wash" phase={1.1} />
      <AnimatedPerson position={[5.4, 0, 21.8]} rotationY={0} role="worker" action="polish" phase={0.9} />
      <AnimatedPerson position={[14.2, 0, 21.8]} rotationY={0} role="worker" action="wash" phase={1.8} />

      {/* Delivery Handover & Walking Customers coming through Entry Gates */}
      <AnimatedPerson position={[14.0, 0, -11.4]} rotationY={Math.PI} role="advisor" action="handover" phase={0.3} />
      <AnimatedPerson position={[15.4, 0, -11.4]} rotationY={-Math.PI / 2} role="customer" action="handover" shirtColor="#0EA5E9" phase={0.9} />
      <WalkingPerson from={[24.2, 0, -13.25]} to={[6, 0, -13.25]} speed={1.6} role="customer" shirtColor="#14B8A6" phase={0.2} />
      <WalkingPerson from={[24.0, 0, 14.5]} to={[1.0, 0, 14.5]} speed={1.5} role="customer" shirtColor="#F97316" phase={1.6} />
    </group>
  );
}
