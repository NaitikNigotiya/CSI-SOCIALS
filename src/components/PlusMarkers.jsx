import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { DOME_CONFIG, CSI_COLORS, domeHeight } from '../constants/domeConfig';

export default function PlusMarkers({ offsetRef }) {
  const pointsRef = useRef();

  const { N, totalPoints, texture, geometry, posAttr } = useMemo(() => {
    const R = DOME_CONFIG.R;
    const STEP = DOME_CONFIG.STEP;
    const n = Math.floor(R / STEP);
    const count = (2 * n + 1) * (2 * n + 1);

    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = CSI_COLORS.markers; // #E0E0E0
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, 7);
    ctx.lineTo(16, 25);
    ctx.moveTo(7, 16);
    ctx.lineTo(25, 16);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);

    const positions = new Float32Array(count * 3);
    const attr = new THREE.BufferAttribute(positions, 3);
    attr.setUsage(THREE.DynamicDrawUsage);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', attr);

    return {
      N: n,
      totalPoints: count,
      texture: tex,
      geometry: geo,
      posAttr: attr,
    };
  }, []);

  // Entrance fade-in
  useEffect(() => {
    if (!pointsRef.current) return;
    pointsRef.current.material.opacity = 0;
    gsap.to(pointsRef.current.material, {
      opacity: 0.42,
      duration: 2.2,
      delay: 0.5,
      ease: 'power2.out',
    });
  }, []);

  useFrame(() => {
    if (!offsetRef?.current || !pointsRef.current) return;
    const { ox, oz } = offsetRef.current;
    const { STEP, YMIN, R } = DOME_CONFIG;

    const fx = ((ox % STEP) + STEP) % STEP;
    const fz = ((oz % STEP) + STEP) % STEP;

    let idx = 0;
    for (let i = -N; i <= N; i++) {
      for (let j = -N; j <= N; j++) {
        const x = i * STEP + fx;
        const z = j * STEP + fz;
        const y = domeHeight(x, z);

        const h = (y - YMIN) / (R - YMIN);
        const ok = y >= YMIN && h > 0.22;

        posAttr.setXYZ(idx, ok ? x : 0, ok ? y * 1.006 : -50, ok ? z : 0);
        idx++;
      }
    }

    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false} raycast={() => null}>
      <pointsMaterial
        map={texture}
        size={0.36}
        transparent
        opacity={0}
        depthWrite={false}
      />
    </points>
  );
}
