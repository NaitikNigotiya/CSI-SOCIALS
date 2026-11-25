import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { DOME_CONFIG, CSI_COLORS, domeHeight } from '../constants/domeConfig';

export default function CurvedGrid({ offsetRef }) {
  const lineRef = useRef();

  const { N, SAMPLES, DV, geometry, posAttr, colAttr } = useMemo(() => {
    const R = DOME_CONFIG.R;
    const STEP = DOME_CONFIG.STEP;
    const n = Math.floor(R / STEP);
    const samples = 140;
    const dv = (2 * R) / samples;
    const verts = 2 * (2 * n + 1) * samples * 2;

    const positions = new Float32Array(verts * 3);
    const colors = new Float32Array(verts * 3);

    const posAttribute = new THREE.BufferAttribute(positions, 3);
    posAttribute.setUsage(THREE.DynamicDrawUsage);

    const colAttribute = new THREE.BufferAttribute(colors, 3);
    colAttribute.setUsage(THREE.DynamicDrawUsage);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', posAttribute);
    geo.setAttribute('color', colAttribute);

    return {
      N: n,
      SAMPLES: samples,
      DV: dv,
      geometry: geo,
      posAttr: posAttribute,
      colAttr: colAttribute,
    };
  }, []);

  // Entrance fade-in animation
  useEffect(() => {
    if (!lineRef.current) return;
    lineRef.current.material.opacity = 0;
    gsap.to(lineRef.current.material, {
      opacity: 0.28,
      duration: 2.2,
      delay: 0.3,
      ease: 'power2.out',
    });
  }, []);

  useFrame(() => {
    if (!offsetRef?.current || !lineRef.current) return;
    const { ox, oz } = offsetRef.current;
    const R = DOME_CONFIG.R;
    const STEP = DOME_CONFIG.STEP;
    const YMIN = DOME_CONFIG.YMIN;

    const fx = ((ox % STEP) + STEP) % STEP;
    const fz = ((oz % STEP) + STEP) % STEP;

    const posArr = posAttr.array;
    const colArr = colAttr.array;

    const cSilverGrid = new THREE.Color(CSI_COLORS.grid);
    const cFadeBlack = new THREE.Color(CSI_COLORS.background);
    const tempCol = new THREE.Color();

    let k = 0;

    for (let axis = 0; axis < 2; axis++) {
      for (let i = -N; i <= N; i++) {
        const u = i * STEP + (axis ? fz : fx);
        for (let s = 0; s < SAMPLES; s++) {
          const v0 = -R + s * DV;
          const v1 = v0 + DV;
          const x0 = axis ? v0 : u;
          const z0 = axis ? u : v0;
          const x1 = axis ? v1 : u;
          const z1 = axis ? u : v1;

          const y0 = domeHeight(x0, z0);
          const y1 = domeHeight(x1, z1);
          const ok = y0 >= YMIN && y1 >= YMIN;

          posArr[k] = ok ? x0 : 0;
          posArr[k + 1] = ok ? y0 * 1.0025 : -50;
          posArr[k + 2] = ok ? z0 : 0;

          const h0 = Math.max(0, Math.min(1, (y0 - YMIN) / (R - YMIN)));
          const fadeWeight0 = Math.pow(Math.min(1, Math.max(0, (h0 - 0.1) / 0.7)), 1.2);
          tempCol.copy(cFadeBlack).lerp(cSilverGrid, fadeWeight0);
          colArr[k] = tempCol.r;
          colArr[k + 1] = tempCol.g;
          colArr[k + 2] = tempCol.b;

          posArr[k + 3] = ok ? x1 : 0;
          posArr[k + 4] = ok ? y1 * 1.0025 : -50;
          posArr[k + 5] = ok ? z1 : 0;

          const h1 = Math.max(0, Math.min(1, (y1 - YMIN) / (R - YMIN)));
          const fadeWeight1 = Math.pow(Math.min(1, Math.max(0, (h1 - 0.1) / 0.7)), 1.2);
          tempCol.copy(cFadeBlack).lerp(cSilverGrid, fadeWeight1);
          colArr[k + 3] = tempCol.r;
          colArr[k + 4] = tempCol.g;
          colArr[k + 5] = tempCol.b;

          k += 6;
        }
      }
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  });

  return (
    <lineSegments ref={lineRef} geometry={geometry} frustumCulled={false} raycast={() => null}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0}
        depthWrite={false}
      />
    </lineSegments>
  );
}
