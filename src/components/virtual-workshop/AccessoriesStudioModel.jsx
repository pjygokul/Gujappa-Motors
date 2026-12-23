import React, { useMemo, useRef } from 'react';
import { ACCESSORIES_STUDIO_ZONES } from '../../data/accessoriesStudioZones';
import { AnimatedPerson, WalkingPerson } from './AnimatedPeople';
import {
  AutoGlassDoor,
  TrackedBayVehicle,
  BusinessServiceCycle,
  ServiceCustomerFlow,
  ArchitecturalRoof,
} from './WorkshopAutomation';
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

/** Sleek low-poly motorcycle for the Bike Workshop bay. */
function Motorcycle({ position = [0, 0, 0], rotation = [0, 0, 0], color = ORANGE }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Service lift / floor mat */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[1.1, 0.08, 2.6]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
      {/* Front & Rear Wheels */}
      {[-0.78, 0.78].map((wz) => (
        <group key={wz} position={[0, 0.42, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.14, 16]} />
            <meshStandardMaterial color="#171C25" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 0.16, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Chassis & Engine Block */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[0.28, 0.36, 0.85]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Fuel Tank */}
      <mesh position={[0, 0.86, 0.22]} castShadow>
        <boxGeometry args={[0.36, 0.26, 0.62]} />
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.25} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.78, -0.35]} castShadow>
        <boxGeometry args={[0.3, 0.14, 0.68]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      {/* Front Forks */}
      <mesh position={[0, 0.74, 0.62]} rotation={[-0.36, 0, 0]} castShadow>
        <boxGeometry args={[0.22, 0.76, 0.1]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Handlebars */}
      <mesh position={[0, 1.08, 0.46]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.76, 10]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} />
      </mesh>
      {/* Exhaust pipe */}
      <mesh position={[0.2, 0.42, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.9, 10]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Headlight & Tail lamp */}
      <mesh position={[0, 0.96, 0.62]}>
        <boxGeometry args={[0.18, 0.14, 0.08]} />
        <meshStandardMaterial color="#FEF9C3" emissive="#FEF08A" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0, 0.82, -0.74]}>
        <boxGeometry args={[0.18, 0.09, 0.06]} />
        <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

/** Refined Nano Ceramic & Polishing studio (slate-blue glossy floor + bright LED bars). */
function CeramicLedStudio({ position, width, depth, carColor, includeVehicle = true }) {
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

      {/* Car facing NORTH (-Z, matching upside-down 180° label direction) */}
      {includeVehicle && (
        <Vehicle position={[0, 0.04, 0.2]} rotation={[0, Math.PI, 0]} color={carColor} type="sedan" />
      )}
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
  const ceramicCarRef = useRef({ x: 12.2, z: -13.2 });
  const washCarRef = useRef({ x: 2.0, z: 11.25 });
  const accCustomerRef = useRef({ x: 22.8, z: -14.8 });
  const fitCustRef = useRef(null);
  const tintCustRef = useRef(null);
  const leatherCustRef = useRef(null);
  const washCustRef = useRef(null);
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

      {/* Interior Glass Section Separations with Functional Sensor-Activated Sliding Glass Doors */}
      {/* North corridor wall Z = -16 split cleanly for Office Billing Door (0.25) & Lounge Door (15) */}
      <GlassPartition position={[-13.625, -16]} size={[24.75, 0.16]} height={3.0} />
      <AutoGlassDoor
        position={[0.25, -16]}
        axis="x"
        openingWidth={3.0}
        height={3.0}
        trackerRefs={[accCustomerRef, fitCustRef, tintCustRef, leatherCustRef]}
        triggerDist={3.8}
      />
      <GlassPartition position={[7.625, -16]} size={[11.75, 0.16]} height={3.0} />
      <AutoGlassDoor
        position={[15, -16]}
        axis="x"
        openingWidth={3.0}
        height={3.0}
        trackerRefs={[accCustomerRef, fitCustRef, tintCustRef, leatherCustRef]}
        triggerDist={3.8}
      />
      <GlassPartition position={[19.25, -16]} size={[5.5, 0.16]} height={3.0} />

      <GlassPartition position={[-10.5, -10.5]} size={[17, 0.16]} height={1.45} />
      {/* Ceramic Studio Bays 1 & 2 Automated Glass Entry Doors along Z = -10.5 */}
      <GlassPartition position={[-0.8, -10.5]} size={[2.4, 0.16]} height={3.0} />
      <AutoGlassDoor
        position={[3, -10.5]}
        axis="x"
        openingWidth={5.2}
        height={3.0}
        trackerRefs={[]}
        triggerDist={4.5}
      />
      <GlassPartition position={[6.8, -10.5]} size={[2.4, 0.16]} height={3.0} />
      <GlassPartition position={[8.95, -10.5]} size={[1.9, 0.16]} height={3.0} />
      <AutoGlassDoor
        position={[12.2, -10.5]}
        axis="x"
        openingWidth={4.6}
        height={3.0}
        trackerRefs={[ceramicCarRef]}
        triggerDist={5.4}
      />
      <GlassPartition position={[18.25, -10.5]} size={[7.5, 0.16]} height={3.0} />
      <GlassPartition position={[-19, -15]} size={[0.16, 22]} height={3.0} />
      <GlassPartition position={[-13, -21]} size={[0.16, 10]} height={3.0} />
      <GlassPartition position={[-7.5, -21]} size={[0.16, 10]} height={3.0} />
      {/* Wall between Office & Customer Lounge (X = +8) with interior Automated Glass Door */}
      <GlassPartition position={[8, -23.75]} size={[0.16, 4.5]} height={3.0} />
      <AutoGlassDoor
        position={[8, -20.0]}
        axis="z"
        openingWidth={3.0}
        height={3.0}
        trackerRefs={[accCustomerRef, fitCustRef, tintCustRef, leatherCustRef]}
        triggerDist={3.8}
      />
      <GlassPartition position={[8, -17.25]} size={[0.16, 2.5]} height={3.0} />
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

      {/* Two LED Ceramic & Polishing Studios — Bay 2 receives a live approaching coupe! */}
      <CeramicLedStudio position={[3, 0, -7.25]} width={9.6} depth={6.1} carColor="#E2E8F0" />
      <CeramicLedStudio
        position={[15, 0, -7.25]}
        width={13.6}
        depth={6.1}
        carColor="#60A5FA"
        includeVehicle={false}
      />
      <BusinessServiceCycle
        serviceName="Ceramic / PPF"
        carEntryPath={[
          [26.0, -13.2],
          [12.2, -13.2],
          [12.2, -7.1],
        ]}
        carDeliveryPath={[
          [12.2, -7.1],
          [12.2, -13.2],
          [16.8, -13.2],
        ]}
        carExitPath={[
          [16.8, -13.2],
          [26.0, -13.2],
        ]}
        customerToLoungePath={[
          [14.2, -13.2],
          [15.0, -14.8],
          [15.0, -19.0],
        ]}
        loungeToOfficePath={[
          [15.0, -19.0],
          [15.0, -20.0],
          [0.25, -20.0],
        ]}
        customerToDeliveryPath={[
          [0.25, -20.0],
          [0.25, -14.8],
          [15.0, -14.8],
          [16.8, -11.6],
        ]}
        advisorIntakePos={[15.8, -13.2]}
        shirtColor="#F47700"
        cycleSeconds={48}
        phaseOffset={0.1}
        carRef={ceramicCarRef}
        customerRef={accCustomerRef}
        showStageBadge={!embedded}
      >
        <Vehicle position={[0, 0.04, 0]} color="#60A5FA" type="sedan" />
      </BusinessServiceCycle>

      {/* Toggleable Architectural Roofs over Accessories/Ceramic, Wash Bays & South Service Rooms */}
      {showRoof && (
        <>
          {/* Accessories, Showroom, Office, Fitting & Nano Ceramic Studios */}
          <ArchitecturalRoof position={[-2, 3.85, -15]} size={[48.4, 22.4]} opacity={0.58} />
          {/* Car Wash Bays A & B */}
          <ArchitecturalRoof position={[-14.5, 3.3, 14.5]} size={[11.4, 13.4]} opacity={0.58} />
          {/* South Row: Wash Inventory, Bike Acc. & Lounge, Bike Workshop & 5-Bay Cleaning */}
          <ArchitecturalRoof position={[1, 2.75, 23.5]} size={[42.4, 5.4]} opacity={0.62} />
        </>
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

      {/* Interior Glass Section Separations (South Building) with Automated Doors for Lounge & Bike Workshop */}
      <GlassPartition position={[-16.2, 21]} size={[7.6, 0.16]} height={2.1} />
      <AutoGlassDoor
        position={[-11.0, 21]}
        axis="x"
        openingWidth={2.8}
        height={2.1}
        trackerRefs={[washCustRef]}
        triggerDist={3.8}
      />
      <GlassPartition position={[-8.0, 21]} size={[3.2, 0.16]} height={2.1} />
      <AutoGlassDoor
        position={[-5.0, 21]}
        axis="x"
        openingWidth={2.8}
        height={2.1}
        trackerRefs={[washCustRef]}
        triggerDist={3.4}
      />
      <GlassPartition position={[9.2, 21]} size={[25.6, 0.16]} height={2.1} />

      {/* 15 — Customer Lounge & Bike Accessories Interior Furniture + Billing Counter */}
      <mesh position={[-12.4, 0.45, 24.4]} castShadow>
        <boxGeometry args={[2.2, 0.82, 1.0]} />
        <meshStandardMaterial color={NAVY} />
      </mesh>
      <mesh position={[-9.6, 0.5, 23.6]} castShadow>
        <boxGeometry args={[2.0, 0.92, 0.85]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
      <mesh position={[-9.6, 0.98, 23.6]}>
        <boxGeometry args={[2.05, 0.08, 0.9]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>

      {/* 16 — Bike Workshop: Motorcycle on service mat + mechanic */}
      <Motorcycle position={[-5.0, 0, 23.6]} rotation={[0, Math.PI * 0.1, 0]} color={ORANGE} />
      <AnimatedPerson position={[-6.2, 0, 23.6]} rotationY={Math.PI / 2} role="worker" action="wrench" phase={0.6} />
      {/* Shortened wash-bay glass splash divider matching open east side in blueprint */}
      <GlassPartition position={[-15.6, 14.5]} size={[8.6, 0.16]} height={2.6} />
      {/* Automated Glass Sliding Doors aligned cleanly onto Car Wash A (Z=11.25) & Car Wash B (Z=17.75) */}
      <GlassPartition position={[-9, 8.5]} size={[0.16, 1.0]} height={2.8} />
      <AutoGlassDoor
        position={[-9, 11.25]}
        axis="z"
        openingWidth={4.5}
        height={2.8}
        trackerRefs={[washCarRef]}
        triggerDist={5.8}
      />
      <GlassPartition position={[-9, 14.5]} size={[0.16, 2.0]} height={2.8} />
      <AutoGlassDoor
        position={[-9, 17.75]}
        axis="z"
        openingWidth={4.5}
        height={2.8}
        trackerRefs={[]}
        triggerDist={4.8}
      />
      <GlassPartition position={[-9, 20.5]} size={[0.16, 1.0]} height={2.8} />
      {/* Live Car driving straight down CLEAR Bay A lane (Z = 11.25) — ZERO walls or parked cars in its path! */}
      <TrackedBayVehicle
        start={[2.4, 11.25]}
        end={[-15.2, 11.25]}
        rotationY={-Math.PI / 2}
        axis="x"
        phaseOffset={0.44}
        cycleSeconds={22}
        trackerRef={washCarRef}
      >
        <Vehicle position={[0, 0, 0]} color="#FFFFFF" type="hatchback" />
      </TrackedBayVehicle>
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

      {/* Car Wash Bay B parked SUV — centered cleanly inside Bay B (Bay A is kept open for live moving car!) */}
      <Vehicle position={[-15.2, 0, 17.75]} rotation={[0, Math.PI / 2, 0]} color="#1E293B" type="suv" />

      {/* Main Car Cleaning Area — parked cleanly EAST so Bay A driving lane (Z=11.25) & walkway (Z=14.5) stay wide open! */}
      <Vehicle position={[12.5, 0, 11.8]} rotation={[0, -Math.PI / 2, 0]} color="#092D63" type="sedan" />
      <Vehicle position={[12.5, 0, 17.6]} rotation={[0, Math.PI / 2, 0]} color="#CBD5E1" type="sedan" />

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

      {/* Ceramic & Polishing LED Studio detailers standing safely BESIDE the vehicles */}
      <AnimatedPerson position={[3.0, 0, -9.1]} rotationY={0} role="worker" action="polish" shirtColor="#171C25" phase={0.1} />
      <AnimatedPerson position={[10.0, 0, -7.2]} rotationY={Math.PI / 2} role="worker" action="polish" shirtColor="#171C25" phase={1.4} />
      <AnimatedPerson position={[15.2, 0, -6.2]} rotationY={-Math.PI / 2} role="worker" action="spray" shirtColor="#171C25" phase={2.2} />

      {/* Showroom & Customer Lounge: advisor behind desk + 1 seated waiting customer */}
      <AnimatedPerson position={[0.25, 0, -22.6]} rotationY={0} role="advisor" action="handover" phase={0.4} />
      <AnimatedPerson position={[13.6, 0, -21.8]} rotationY={0} role="customer" action="seated" shirtColor="#2563EB" phase={0.7} />

      {/* Billing Cashier / Advisor behind Desk in 15 · Bike Acc. & Lounge */}
      <AnimatedPerson position={[-9.6, 0, 24.75]} rotationY={Math.PI} role="advisor" action="handover" phase={0.5} />

      {/* Car Wash A & B crew safely beside bay lanes */}
      <AnimatedPerson position={[-14.2, 0, 9.3]} rotationY={0} role="worker" action="wash" phase={0.2} />
      <AnimatedPerson position={[-14.2, 0, 19.6]} rotationY={Math.PI} role="worker" action="wash" phase={1.1} />
      <AnimatedPerson position={[5.4, 0, 21.8]} rotationY={0} role="worker" action="polish" phase={0.9} />
      <AnimatedPerson position={[14.2, 0, 21.8]} rotationY={0} role="worker" action="wash" phase={1.8} />

      {/* Delivery Handover advisor */}
      <AnimatedPerson position={[17.8, 0, -11.8]} rotationY={Math.PI} role="advisor" action="handover" phase={0.3} />

      {/* Reduced, Realistic Service Customers (Ceramic primary cycle + Extra Fittings + Car Wash) */}
      <ServiceCustomerFlow
        serviceName="Extra Fittings"
        badgeColor="#2563EB"
        shirtColor="#2563EB"
        bayPos={[-10.5, -11.4]}
        toLoungePath={[[-10.5, -11.4], [-10.5, -14.8], [15.0, -14.8], [13.4, -19.0]]}
        toOfficePath={[[13.4, -19.0], [13.4, -20.0], [1.8, -20.0]]}
        toBayPath={[[1.8, -20.0], [0.25, -14.8], [-10.5, -14.8], [-10.5, -11.4]]}
        cycleSeconds={46}
        phaseOffset={0.22}
        trackerRef={fitCustRef}
        showBadge={!embedded}
      />
      <ServiceCustomerFlow
        serviceName="Car Wash"
        badgeColor="#0891B2"
        shirtColor="#0891B2"
        bayPos={[-6.0, 14.5]}
        toLoungePath={[[-6.0, 14.5], [-11.0, 18.2], [-11.0, 22.0], [-12.4, 23.6]]}
        toOfficePath={[[-12.4, 23.6], [-9.6, 22.5]]}
        toBayPath={[[-9.6, 22.5], [-11.0, 21.0], [-11.0, 18.2], [-6.0, 14.5]]}
        cycleSeconds={40}
        phaseOffset={0.55}
        trackerRef={washCustRef}
        showBadge={!embedded}
      />
    </group>
  );
}
