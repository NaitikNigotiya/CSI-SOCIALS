import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import Globe from './Globe';
import GlobeRimArc from './GlobeRimArc';
import Starfield from './Starfield';
import CurvedGrid from './CurvedGrid';
import PlusMarkers from './PlusMarkers';
import GridPhotoSystem from './GridPhotoSystem';
import { DOME_CONFIG } from '../constants/domeConfig';

// Responsive continuous camera placement calibrated for the dome across all viewport ratios
function CameraRig({ zoomFactor = 1 }) {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);

    // Continuous parametric interpolation between desktop (aspect >= 1.5) and portrait mobile (aspect <= 0.45)
    const t = Math.min(1, Math.max(0, (1.5 - aspect) / (1.5 - 0.45)));

    // Desktop framing: Y = 19, Z = 27, lookAt: (0, 4, 1)
    // Mobile framing:  Y = 27.5, Z = 39.5, lookAt: (0, 3.6, 1.8)
    const baseY = 19 + (27.5 - 19) * t;
    const baseZ = 27 + (39.5 - 27) * t;
    const lookY = 4 + (3.6 - 4) * t;
    const lookZ = 1 + (1.8 - 1) * t;

    camera.position.set(0, baseY * zoomFactor, baseZ * zoomFactor);
    camera.lookAt(0, lookY, lookZ);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }, [camera, size, zoomFactor]);

  return null;
}

// Main animated dome container with entrance transitions
function DomeGroup({ offsetRef, domeGroupRef, onSelectPhoto, activePhotoId }) {
  useEffect(() => {
    if (!domeGroupRef?.current) return;
    const group = domeGroupRef.current;

    // Initial entrance state: sunken below and slightly contracted
    group.position.y = DOME_CONFIG.Y_SHIFT - 7.5;
    group.scale.set(0.78, 0.78, 0.78);
    group.rotation.x = 0.12;

    // Cinematic planetary rise animation on open/reload
    gsap.to(group.position, {
      y: DOME_CONFIG.Y_SHIFT,
      duration: 2.3,
      ease: 'expo.out',
    });

    gsap.to(group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 2.2,
      ease: 'power3.out',
    });

    gsap.to(group.rotation, {
      x: 0,
      duration: 2.4,
      ease: 'power3.out',
    });
  }, [domeGroupRef]);

  return (
    <group ref={domeGroupRef} position={[0, DOME_CONFIG.Y_SHIFT, 0]}>
      <Globe />
      <GlobeRimArc />
      <CurvedGrid offsetRef={offsetRef} />
      <PlusMarkers offsetRef={offsetRef} />
      <GridPhotoSystem
        offsetRef={offsetRef}
        onSelectPhoto={onSelectPhoto}
        activePhotoId={activePhotoId}
      />
    </group>
  );
}

// 3D Scene Contents
function SceneContent({
  offsetRef,
  isDraggingRef,
  domeGroupRef,
  onSelectPhoto,
  activePhotoId,
  isPhotoOpen,
  zoomFactor,
}) {
  const idleSpeed = 0.012;
  const [isVisible, setIsVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );

  // Monitor tab visibility to pause unnecessary processing when hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useFrame(() => {
    if (!offsetRef.current || isPhotoOpen || !isVisible) return;
    const offset = offsetRef.current;

    if (!isDraggingRef.current && !offset.isTweening) {
      // Natural inertia & slow ambient drift
      offset.ox += offset.vx;
      offset.oz += offset.vz;

      const targetVx = -idleSpeed;
      offset.vx += (targetVx - offset.vx) * 0.05;
      offset.vz += (0 - offset.vz) * 0.05;
    }
  });

  return (
    <>
      <CameraRig zoomFactor={zoomFactor} />
      <Starfield />
      <DomeGroup
        offsetRef={offsetRef}
        domeGroupRef={domeGroupRef}
        onSelectPhoto={onSelectPhoto}
        activePhotoId={activePhotoId}
      />
    </>
  );
}

export default function DomeCanvas({
  targetControllerRef,
  sharedOffsetRef,
  onSelectPhoto,
  activePhotoId,
  isPhotoOpen,
}) {
  const localOffsetRef = useRef({
    ox: -4,
    oz: 1,
    vx: 0,
    vz: 0,
    isTweening: false,
  });

  const domeGroupRef = useRef();
  const offsetRef = sharedOffsetRef || localOffsetRef;

  const isDownRef = useRef(false);
  const isDraggingRef = useRef(false);
  const pointerStartRef = useRef({ x: 0, y: 0 });
  const pointerLastRef = useRef({ x: 0, y: 0 });
  const totalMovedRef = useRef(0);
  const tweenRef = useRef(null);

  const [isDraggingState, setIsDraggingState] = useState(false);
  const [zoomFactor, setZoomFactor] = useState(1.0);
  const initialPinchDistRef = useRef(null);
  const initialZoomRef = useRef(1.0);

  // Reset/Replay animation with cinematic re-entrance
  const replayView = useCallback(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
    }
    offsetRef.current.isTweening = true;
    offsetRef.current.vx = 0;
    offsetRef.current.vz = 0;
    setZoomFactor(1.0);

    // Reset offset
    tweenRef.current = gsap.to(offsetRef.current, {
      ox: -4,
      oz: 1,
      duration: 1.4,
      ease: 'power2.inOut',
      onComplete: () => {
        offsetRef.current.isTweening = false;
      },
    });

    // Replay entrance rise
    if (domeGroupRef.current) {
      const group = domeGroupRef.current;
      gsap.fromTo(
        group.position,
        { y: DOME_CONFIG.Y_SHIFT - 5.5 },
        { y: DOME_CONFIG.Y_SHIFT, duration: 1.8, ease: 'expo.out' }
      );
      gsap.fromTo(
        group.scale,
        { x: 0.84, y: 0.84, z: 0.84 },
        { x: 1, y: 1, z: 1, duration: 1.8, ease: 'power3.out' }
      );
    }
  }, [offsetRef]);

  // Expose controller methods
  useEffect(() => {
    if (targetControllerRef) {
      targetControllerRef.current = {
        replay: replayView,
      };
    }
  }, [targetControllerRef, replayView]);

  const handlePointerDown = (e) => {
    if (isPhotoOpen) return;
    if (tweenRef.current) {
      tweenRef.current.kill();
      offsetRef.current.isTweening = false;
    }
    isDownRef.current = true;
    isDraggingRef.current = false;
    totalMovedRef.current = 0;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    pointerLastRef.current = { x: e.clientX, y: e.clientY };

    const onPointerMove = (ev) => {
      if (isPhotoOpen || !isDownRef.current) return;
      const dx = ev.clientX - pointerLastRef.current.x;
      const dy = ev.clientY - pointerLastRef.current.y;
      pointerLastRef.current = { x: ev.clientX, y: ev.clientY };

      totalMovedRef.current += Math.abs(dx) + Math.abs(dy);

      // Only engage drag if movement exceeds jitter threshold (10px)
      if (totalMovedRef.current > 10) {
        if (!isDraggingRef.current) {
          isDraggingRef.current = true;
          setIsDraggingState(true);
        }

        offsetRef.current.vx = dx * 0.03;
        offsetRef.current.vz = dy * 0.045;
        offsetRef.current.ox += offsetRef.current.vx;
        offsetRef.current.oz += offsetRef.current.vz;
      }
    };

    const onPointerUp = () => {
      isDownRef.current = false;
      isDraggingRef.current = false;
      setIsDraggingState(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
  };

  // Two-finger pinch-to-zoom gesture handling
  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      initialPinchDistRef.current = dist;
      initialZoomRef.current = zoomFactor;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && initialPinchDistRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (dist > 10) {
        const scale = initialPinchDistRef.current / dist;
        const newZoom = Math.min(1.25, Math.max(0.85, initialZoomRef.current * scale));
        setZoomFactor(newZoom);
      }
    }
  };

  const handleTouchEnd = (e) => {
    if (e.touches.length < 2) {
      initialPinchDistRef.current = null;
    }
  };

  return (
    <div
      className={`canvas-container ${isDraggingState ? 'drag' : ''}`}
      onPointerDown={handlePointerDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <Canvas
        camera={{ fov: 38, near: 0.1, far: 250, position: [0, 19, 27] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)]}
      >
        <SceneContent
          offsetRef={offsetRef}
          isDraggingRef={isDraggingRef}
          domeGroupRef={domeGroupRef}
          onSelectPhoto={onSelectPhoto}
          activePhotoId={activePhotoId}
          isPhotoOpen={isPhotoOpen}
          zoomFactor={zoomFactor}
        />
      </Canvas>
    </div>
  );
}
