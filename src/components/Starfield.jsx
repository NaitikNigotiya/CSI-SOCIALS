import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CSI_COLORS } from '../constants/domeConfig';

export default function Starfield() {
  const pointsRef = useRef();

  const { geometry, material, velocities } = useMemo(() => {
    // Balanced star density (200 particles)
    const count = 200;
    const positions = new Float32Array(count * 3);
    const vels = [];

    for (let i = 0; i < count; i++) {
      // Widely dispersed across the vast dark space
      positions[i * 3] = (Math.random() - 0.5) * 95;
      positions[i * 3 + 1] = Math.random() * 34 + 4; // upper sky
      positions[i * 3 + 2] = -Math.random() * 50 - 8;

      // Slow, tranquil drift velocities
      vels.push({
        vx: (Math.random() - 0.5) * 0.007,
        vy: (Math.random() - 0.5) * 0.005 + 0.002, // very slow ambient drift
        vz: (Math.random() - 0.5) * 0.006,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Circular soft star canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.25, CSI_COLORS.silver);
    grad.addColorStop(0.7, 'rgba(212, 212, 212, 0.15)');
    grad.addColorStop(1, 'rgba(212, 212, 212, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const texture = new THREE.CanvasTexture(canvas);

    const mat = new THREE.PointsMaterial({
      map: texture,
      size: 0.75,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat, velocities: vels };
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;

    const posAttr = pointsRef.current.geometry.attributes.position;
    const arr = posAttr.array;
    const count = velocities.length;

    // Tranquil drift with wide boundary wrapping
    for (let i = 0; i < count; i++) {
      const v = velocities[i];

      arr[i * 3] += v.vx;
      arr[i * 3 + 1] += v.vy;
      arr[i * 3 + 2] += v.vz;

      if (arr[i * 3] > 48) arr[i * 3] = -48;
      if (arr[i * 3] < -48) arr[i * 3] = 48;

      if (arr[i * 3 + 1] > 38) arr[i * 3 + 1] = 3;
      if (arr[i * 3 + 1] < 3) arr[i * 3 + 1] = 38;

      if (arr[i * 3 + 2] > -4) arr[i * 3 + 2] = -58;
      if (arr[i * 3 + 2] < -58) arr[i * 3 + 2] = -4;
    }

    posAttr.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} raycast={() => null} />;
}
