import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { WorkshopModel } from './WorkshopModel';
import { AccessoriesStudioModel } from './AccessoriesStudioModel';
import { AlignmentModel } from './AlignmentModel';
import { MasterMapModel } from './MasterMapModel';
import { WorkshopCamera } from './WorkshopCamera';
import { WorkshopControls } from './WorkshopControls';
import { FirstPersonControls } from './FirstPersonControls';
import { WorkshopHotspots } from './WorkshopHotspots';
import { WebGLFallback, WorkshopLoadingScreen } from './WorkshopLoadingScreen';

/**
 * Lightweight WebGL capability probe that properly cleans up the probe
 * context so Chrome's per-tab WebGL context limit is never exhausted.
 */
function hasWebGLSupport() {
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function WorkshopScene({
  facility,
  config,
  zones,
  obstacles,
  mode,
  selectedZone,
  selectedZoneId,
  hoveredZoneId,
  onSelectZone,
  onSelectFacility,
  onHoverZone,
  showLabels,
  showRoof,
  resetNonce,
  touchInputRef,
  requestPointerLock,
  cinematicActive = false,
  cinematicPaused = false,
  cinematicStop = null,
}) {
  const controlsRef = useRef(null);
  const cleanupRef = useRef(null);
  const [webglOk, setWebglOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setWebglOk(hasWebGLSupport());
    return () => {
      if (cleanupRef.current) cleanupRef.current();
    };
  }, []);

  if (!webglOk) {
    return <WebGLFallback />;
  }

  return (
    <div className="relative isolate z-0 h-full w-full overflow-hidden">
      {contextLost && (
        <div className="absolute inset-0 z-40">
          <WebGLFallback />
        </div>
      )}

      <Suspense fallback={<WorkshopLoadingScreen />}>
        {/* Single persistent WebGL <Canvas> — swaps child 3D facilities cleanly without
            destroying/recreating GPU contexts on facility switch or HMR. */}
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{
            position: config.defaultCamera.position,
            fov: 42,
            near: 0.25,
            far: 480,
          }}
          gl={{
            antialias: true,
            powerPreference: 'default',
            failIfMajorPerformanceCaveat: false,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);
            cleanupRef.current = () => {
              canvas.removeEventListener('webglcontextlost', handleLost, false);
              canvas.removeEventListener('webglcontextrestored', handleRestored, false);
            };
          }}
          className="h-full w-full"
        >
          <color attach="background" args={['#E2EBF4']} />
          <fog attach="fog" args={['#E2EBF4', 220, 440]} />

          <ambientLight intensity={0.68} />
          <hemisphereLight args={['#F8FAFC', '#64748B', 0.65]} />
          <directionalLight
            position={[48, 72, 42]}
            intensity={1.3}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-left={-75}
            shadow-camera-right={75}
            shadow-camera-top={60}
            shadow-camera-bottom={-60}
            shadow-camera-near={10}
            shadow-camera-far={220}
            shadow-bias={-0.0005}
          />
          <directionalLight position={[-48, 38, -32]} intensity={0.45} color="#BFDBFE" />

          {facility === 'master' ? (
            <MasterMapModel onSelectFacility={onSelectFacility} />
          ) : facility === 'accessories-ceramic' ? (
            <AccessoriesStudioModel
              selectedZoneId={selectedZoneId}
              hoveredZoneId={hoveredZoneId}
              onSelectZone={onSelectZone}
              onHoverZone={onHoverZone}
              showRoof={showRoof}
            />
          ) : facility === 'alignment' ? (
            <AlignmentModel
              selectedZoneId={selectedZoneId}
              hoveredZoneId={hoveredZoneId}
              onSelectZone={onSelectZone}
              onHoverZone={onHoverZone}
              showRoof={showRoof}
            />
          ) : (
            <WorkshopModel
              selectedZoneId={selectedZoneId}
              hoveredZoneId={hoveredZoneId}
              onSelectZone={onSelectZone}
              onHoverZone={onHoverZone}
              showRoof={showRoof}
            />
          )}

          {facility !== 'master' && (
            <WorkshopHotspots
              zones={zones}
              visible={showLabels && mode === 'orbit' && !cinematicActive}
              selectedZoneId={selectedZoneId}
              hoveredZoneId={hoveredZoneId}
              onSelectZone={onSelectZone}
            />
          )}

          <WorkshopControls
            controlsRef={controlsRef}
            enabled={mode === 'orbit' && (!cinematicActive || cinematicPaused)}
          />
          <WorkshopCamera
            config={config}
            targetZone={selectedZone}
            mode={mode}
            controlsRef={controlsRef}
            resetNonce={resetNonce}
            cinematicActive={cinematicActive}
            cinematicPaused={cinematicPaused}
            cinematicStop={cinematicStop}
          />

          <FirstPersonControls
            config={config}
            obstacles={obstacles}
            active={mode === 'walkthrough'}
            touchInputRef={touchInputRef}
            requestPointerLock={requestPointerLock}
          />
        </Canvas>
      </Suspense>
    </div>
  );
}
