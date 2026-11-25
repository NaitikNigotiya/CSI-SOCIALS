import React, { useRef, useMemo, useEffect, useState, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { DOME_CONFIG, wrapTo, domeHeight } from '../constants/domeConfig';
import { loadTexture } from '../utils/textureLoader';

// Custom shader material for exact spherical mapping, cover cropping, and bottom horizon fade
const CellShader = {
  vertexShader: `
    uniform float uR;
    uniform float uYMin;
    varying vec2 vUv;
    varying float vFade;

    void main() {
      vUv = uv;
      // Calculate height-attenuated horizon fade matching curved grid lines
      float h = clamp((position.y - uYMin) / (uR - uYMin), 0.0, 1.0);
      vFade = pow(clamp((h - 0.05) / 0.65, 0.0, 1.0), 1.2);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform vec2 uUvScale;
    uniform float uHover;
    uniform float uOpacity;
    uniform float uHasTexture;
    varying vec2 vUv;
    varying float vFade;

    void main() {
      vec3 col = vec3(0.09, 0.09, 0.11);
      float alpha = 0.25 * uOpacity * vFade;

      if (uHasTexture > 0.5) {
        // Cover-style texture UV cropping
        vec2 uv = (vUv - 0.5) * uUvScale + 0.5;
        vec4 tex = texture2D(uTexture, uv);

        // Subtle brightness increase on hover (no movement, no size change)
        col = mix(tex.rgb, tex.rgb * 1.15 + vec3(0.04), uHover);
        
        float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float edgeGlow = smoothstep(0.06, 0.01, edgeDist) * uHover;
        col = mix(col, vec3(1.0), edgeGlow * 0.5);

        alpha = tex.a * uOpacity * vFade;
      }

      gl_FragColor = vec4(col, alpha);
    }
  `,
};

export default function GridPhotoCell({
  photo,
  offsetRef,
  onSelectPhoto,
  activePhotoId,
}) {
  const meshRef = useRef();
  const matRef = useRef();
  const [texture, setTexture] = useState(null);
  const [hovered, setHovered] = useState(false);
  const hoverValRef = useRef(0);
  const pointerDownRef = useRef({ x: 0, y: 0, time: 0 });
  const isLoadRequestedRef = useRef(false);

  const { camera, gl } = useThree();
  const { row, col, src, thumbSrc } = photo;
  const M = 8; // 8x8 quads subdivision for smooth spherical curvature

  // Pre-generate subdivided grid geometry attributes
  const { geometry, posAttr } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertsCount = (M + 1) * (M + 1);
    const positions = new Float32Array(vertsCount * 3);
    const uvArray = new Float32Array(vertsCount * 2);
    const indexArray = [];

    let pIdx = 0;
    let uIdx = 0;

    for (let j = 0; j <= M; j++) {
      const v = j / M;
      for (let i = 0; i <= M; i++) {
        const u = i / M;
        uvArray[uIdx++] = u;
        uvArray[uIdx++] = 1.0 - v; // Standard upright image orientation
        positions[pIdx++] = 0;
        positions[pIdx++] = -100;
        positions[pIdx++] = 0;
      }
    }

    // Counter-clockwise triangle winding for outward spherical normal orientation
    for (let j = 0; j < M; j++) {
      for (let i = 0; i < M; i++) {
        const a = j * (M + 1) + i;
        const b = a + 1;
        const c = (j + 1) * (M + 1) + i;
        const d = c + 1;
        indexArray.push(a, c, b);
        indexArray.push(b, c, d);
      }
    }

    const posAttribute = new THREE.BufferAttribute(positions, 3);
    posAttribute.setUsage(THREE.DynamicDrawUsage);

    geo.setAttribute('position', posAttribute);
    geo.setAttribute('uv', new THREE.BufferAttribute(uvArray, 2));
    geo.setIndex(indexArray);

    // Initial generous bounding sphere so raycaster never skips mesh on load
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), DOME_CONFIG.R * 2.5);
    geo.boundingBox = null;

    return {
      geometry: geo,
      posAttr: posAttribute,
    };
  }, [M]);

  // Shader Uniforms
  const uniforms = useMemo(() => {
    return {
      uTexture: { value: null },
      uUvScale: { value: new THREE.Vector2(1.0, 1.0) },
      uHover: { value: 0.0 },
      uOpacity: { value: 0.0 },
      uHasTexture: { value: 0.0 },
      uR: { value: DOME_CONFIG.R },
      uYMin: { value: DOME_CONFIG.YMIN },
    };
  }, []);

  // Update cover aspect ratio and bind texture when loaded
  useEffect(() => {
    if (!texture || !texture.image) return;
    const img = texture.image;
    const aspect = img.width && img.height ? img.width / img.height : 1.0;
    let sx = 1.0;
    let sy = 1.0;
    if (aspect > 1.0) {
      sx = 1.0 / aspect;
      sy = 1.0;
    } else if (aspect < 1.0) {
      sx = 1.0;
      sy = aspect;
    }
    uniforms.uUvScale.value.set(sx, sy);
    uniforms.uTexture.value = texture;
    uniforms.uHasTexture.value = 1.0;
  }, [texture, uniforms]);

  // Entrance opacity animation
  useEffect(() => {
    if (!matRef.current) return;
    gsap.to(uniforms.uOpacity, {
      value: 1.0,
      duration: 2.2,
      delay: 0.35,
      ease: 'power2.out',
    });
  }, [uniforms]);

  // Hide original 3D mesh when expanded viewer has taken over
  useEffect(() => {
    if (activePhotoId === photo.id) {
      uniforms.uOpacity.value = 0.0;
    } else {
      uniforms.uOpacity.value = 1.0;
    }
  }, [activePhotoId, photo.id, uniforms]);

  // Calculate projected 2D screen coordinates and perspective
  const getProjectedBounds = useCallback(() => {
    if (!offsetRef?.current || !gl?.domElement) return null;

    const { ox, oz } = offsetRef.current;
    const { STEP, WX, WZ, Y_SHIFT, YMIN } = DOME_CONFIG;
    const x0 = wrapTo(col * STEP + ox, WX);
    const z0 = wrapTo(row * STEP + oz, WZ);

    const corners = [
      { x: x0, z: z0 },
      { x: x0 + STEP, z: z0 },
      { x: x0 + STEP, z: z0 + STEP },
      { x: x0, z: z0 + STEP },
    ];

    const rect = gl.domElement.getBoundingClientRect();
    const screenPts = corners.map((c) => {
      const y = Math.max(YMIN, domeHeight(c.x, c.z)) * 1.0015;
      const v = new THREE.Vector3(c.x, y + Y_SHIFT, c.z);
      v.project(camera);
      return {
        x: (v.x * 0.5 + 0.5) * rect.width + rect.left,
        y: (-v.y * 0.5 + 0.5) * rect.height + rect.top,
      };
    });

    const minX = Math.min(...screenPts.map((p) => p.x));
    const maxX = Math.max(...screenPts.map((p) => p.x));
    const minY = Math.min(...screenPts.map((p) => p.y));
    const maxY = Math.max(...screenPts.map((p) => p.y));

    // Center
    const cx = x0 + STEP * 0.5;
    const cz = z0 + STEP * 0.5;
    const cy = Math.max(YMIN, domeHeight(cx, cz)) * 1.0015;
    const vCenter = new THREE.Vector3(cx, cy + Y_SHIFT, cz);
    vCenter.project(camera);
    const centerX = (vCenter.x * 0.5 + 0.5) * rect.width + rect.left;
    const centerY = (-vCenter.y * 0.5 + 0.5) * rect.height + rect.top;

    // Normal tilt
    const norm = new THREE.Vector3(cx, cy, cz).normalize();
    const tiltX = Math.max(-40, Math.min(40, -norm.z * 32));
    const tiltY = Math.max(-40, Math.min(40, norm.x * 32));

    const imgAspect = texture?.image?.width && texture?.image?.height
      ? texture.image.width / texture.image.height
      : 1.33;

    const w = Math.max(36, Math.round(maxX - minX));
    const h = Math.max(36, Math.round(maxY - minY));

    return {
      left: Math.round(centerX - w / 2),
      top: Math.round(centerY - h / 2),
      width: w,
      height: h,
      centerX: Math.round(centerX),
      centerY: Math.round(centerY),
      tiltX: Math.round(tiltX),
      tiltY: Math.round(tiltY),
      aspect: imgAspect,
    };
  }, [camera, gl, col, row, offsetRef, texture]);

  // Frame update: Lock cell mesh precisely to (row, col) grid boundaries
  useFrame(() => {
    if (!offsetRef?.current || !meshRef.current) return;

    const { ox, oz } = offsetRef.current;
    const { R, STEP, YMIN, WX, WZ } = DOME_CONFIG;
    const RMAX2 = R * R - YMIN * YMIN;

    // Boundaries of this cell in wrapped spherical grid space
    const x0 = wrapTo(col * STEP + ox, WX);
    const z0 = wrapTo(row * STEP + oz, WZ);

    const cellCenterX = x0 + 0.5 * STEP;
    const cellCenterZ = z0 + 0.5 * STEP;
    const distCenterSq = cellCenterX * cellCenterX + cellCenterZ * cellCenterZ;

    // Visibility test: cell is outside usable hemisphere
    if (distCenterSq >= RMAX2 * 0.985) {
      meshRef.current.visible = false;
      return;
    }

    const yCenter = domeHeight(cellCenterX, cellCenterZ);
    if (yCenter < YMIN * 0.95) {
      meshRef.current.visible = false;
      return;
    }

    meshRef.current.visible = activePhotoId !== photo.id;

    // On-demand lazy loading: only request texture when cell enters visible hemisphere
    if (!isLoadRequestedRef.current) {
      isLoadRequestedRef.current = true;
      const targetSrc = thumbSrc || src;
      loadTexture(targetSrc).then((loadedTex) => {
        if (loadedTex && meshRef.current) {
          setTexture(loadedTex);
        }
      });
    }

    // Smooth hover transition
    const targetHover = hovered ? 1.0 : 0.0;
    hoverValRef.current += (targetHover - hoverValRef.current) * 0.2;
    uniforms.uHover.value = hoverValRef.current;

    // Calculate exact curved spherical vertices for each segment of the cell
    const posArr = posAttr.array;
    let pIdx = 0;

    for (let j = 0; j <= M; j++) {
      const t = j / M;
      const zLocal = z0 + t * STEP;

      for (let i = 0; i <= M; i++) {
        const s = i / M;
        const xLocal = x0 + s * STEP;

        const yBase = domeHeight(xLocal, zLocal);
        const isValid = yBase >= YMIN * 0.85;

        if (isValid) {
          posArr[pIdx++] = xLocal;
          posArr[pIdx++] = yBase * 1.0015;
          posArr[pIdx++] = zLocal;
        } else {
          posArr[pIdx++] = xLocal;
          posArr[pIdx++] = -100; // Clip below ground
          posArr[pIdx++] = zLocal;
        }
      }
    }

    posAttr.needsUpdate = true;

    // Dynamically update bounding sphere to match current rotated position for 100% reliable raycasting
    if (!geometry.boundingSphere) {
      geometry.boundingSphere = new THREE.Sphere();
    }
    geometry.boundingSphere.center.set(cellCenterX, yCenter * 1.0015, cellCenterZ);
    geometry.boundingSphere.radius = STEP * 2.5;
    geometry.boundingBox = null;
  });

  const lastActiveRef = useRef(0);

  const activatePhoto = useCallback((e) => {
    if (e) {
      e.stopPropagation?.();
    }
    const now = performance.now();
    if (now - lastActiveRef.current < 450) return;
    lastActiveRef.current = now;

    // Guard against active drag flick release
    if (offsetRef?.current) {
      const vx = Math.abs(offsetRef.current.vx || 0);
      const vz = Math.abs(offsetRef.current.vz || 0);
      if (vx > 0.08 || vz > 0.08) return;
    }

    const bounds = getProjectedBounds();
    if (onSelectPhoto && bounds) {
      onSelectPhoto(photo, bounds);
    }
  }, [getProjectedBounds, onSelectPhoto, photo, offsetRef]);

  const handlePointerDown = (e) => {
    const cx = e.clientX ?? e.nativeEvent?.clientX ?? 0;
    const cy = e.clientY ?? e.nativeEvent?.clientY ?? 0;
    pointerDownRef.current = {
      x: cx,
      y: cy,
      time: performance.now(),
    };
  };

  const handlePointerUp = (e) => {
    const cx = e.clientX ?? e.nativeEvent?.clientX ?? 0;
    const cy = e.clientY ?? e.nativeEvent?.clientY ?? 0;
    const dx = cx - pointerDownRef.current.x;
    const dy = cy - pointerDownRef.current.y;
    const dist = Math.hypot(dx, dy);
    const elapsed = performance.now() - pointerDownRef.current.time;

    // Generous tap threshold: <= 18px movement and < 800ms duration (or fallback if pointerdown was synthetic)
    if (pointerDownRef.current.time === 0 || (dist <= 18 && elapsed < 800)) {
      activatePhoto(e);
    }
  };

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onClick={activatePhoto}
    >
      <shaderMaterial
        ref={matRef}
        vertexShader={CellShader.vertexShader}
        fragmentShader={CellShader.fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthTest={true}
        depthWrite={true}
        polygonOffset={true}
        polygonOffsetFactor={1.0}
        polygonOffsetUnits={1.0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
