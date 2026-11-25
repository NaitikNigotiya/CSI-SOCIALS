import React, { useMemo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import { DOME_CONFIG, CSI_COLORS } from '../constants/domeConfig';

export default function GlobeRimArc() {
  const crispLineRef = useRef();
  const haloLineRef = useRef();

  const { crispArc, haloArc } = useMemo(() => {
    const R = DOME_CONFIG.R * 1.002;
    const pointsCount = 140;
    const maxAngle = (72 * Math.PI) / 180;
    const phi = (37 * Math.PI) / 180;

    const positionsCrisp = [];
    const colorsCrisp = [];
    const positionsHalo = [];
    const colorsHalo = [];

    const rimColor = new THREE.Color(CSI_COLORS.rim); // #D4D4D4
    const darkFade = new THREE.Color(CSI_COLORS.domeLow); // #0C0C0C
    const tempColor = new THREE.Color();

    for (let i = 0; i <= pointsCount; i++) {
      const t = i / pointsCount;
      const theta = (t * 2 - 1) * maxAngle;

      const x = R * Math.cos(phi) * Math.sin(theta);
      const y = R * Math.sin(phi);
      const z = -R * Math.cos(phi) * Math.cos(theta);

      const edgeFactor = Math.pow(1 - Math.pow(Math.abs(t * 2 - 1), 2.2), 1.2);

      positionsCrisp.push(x, y, z);
      tempColor.copy(darkFade).lerp(rimColor, edgeFactor * 0.75);
      colorsCrisp.push(tempColor.r, tempColor.g, tempColor.b);

      const haloR = R * 1.008;
      const hx = haloR * Math.cos(phi) * Math.sin(theta);
      const hy = haloR * Math.sin(phi) + 0.03;
      const hz = -haloR * Math.cos(phi) * Math.cos(theta);

      positionsHalo.push(hx, hy, hz);
      tempColor.copy(darkFade).lerp(rimColor, edgeFactor * 0.28);
      colorsHalo.push(tempColor.r, tempColor.g, tempColor.b);
    }

    const geoCrisp = new THREE.BufferGeometry();
    geoCrisp.setAttribute('position', new THREE.Float32BufferAttribute(positionsCrisp, 3));
    geoCrisp.setAttribute('color', new THREE.Float32BufferAttribute(colorsCrisp, 3));

    const geoHalo = new THREE.BufferGeometry();
    geoHalo.setAttribute('position', new THREE.Float32BufferAttribute(positionsHalo, 3));
    geoHalo.setAttribute('color', new THREE.Float32BufferAttribute(colorsHalo, 3));

    const matCrisp = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.NormalBlending,
      linewidth: 1,
    });

    const matHalo = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.NormalBlending,
      linewidth: 1.5,
    });

    return {
      crispArc: { geometry: geoCrisp, material: matCrisp },
      haloArc: { geometry: geoHalo, material: matHalo },
    };
  }, []);

  // Entrance fade-in
  useEffect(() => {
    if (crispLineRef.current && haloLineRef.current) {
      gsap.to(crispLineRef.current.material, {
        opacity: 0.65,
        duration: 2.2,
        delay: 0.4,
        ease: 'power2.out',
      });
      gsap.to(haloLineRef.current.material, {
        opacity: 0.22,
        duration: 2.2,
        delay: 0.4,
        ease: 'power2.out',
      });
    }
  }, []);

  return (
    <group>
      <line ref={crispLineRef} geometry={crispArc.geometry} material={crispArc.material} raycast={() => null} />
      <line ref={haloLineRef} geometry={haloArc.geometry} material={haloArc.material} raycast={() => null} />
    </group>
  );
}
