import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DOME_CONFIG, CSI_COLORS } from '../constants/domeConfig';

const GlobeShader = {
  uniforms: {
    uBackground: { value: new THREE.Color(CSI_COLORS.background) },       // #080808
    uDomeLow: { value: new THREE.Color(CSI_COLORS.domeLow) },             // #0C0C0C
    uDomeMid: { value: new THREE.Color(CSI_COLORS.domeMid) },             // #242426
    uDomeHighlight: { value: new THREE.Color(CSI_COLORS.domeHighlight) }, // #505055
    uRimColor: { value: new THREE.Color(CSI_COLORS.rim) },                 // #D4D4D4
    uYMin: { value: DOME_CONFIG.YMIN },
    uRadius: { value: DOME_CONFIG.R },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    varying vec3 vViewDir;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPosition = position; // Local position relative to sphere center
      vViewDir = normalize(cameraPosition - worldPos.xyz);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uBackground;
    uniform vec3 uDomeLow;
    uniform vec3 uDomeMid;
    uniform vec3 uDomeHighlight;
    uniform vec3 uRimColor;
    uniform float uYMin;
    uniform float uRadius;

    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    varying vec3 vViewDir;

    void main() {
      // Height ratio normalized from cutoff base to sphere apex
      float h = clamp((vWorldPosition.y - uYMin) / (uRadius - uYMin), 0.0, 1.0);

      // Smooth cinematic 3-stop vertical gradient:
      // Lower: #080808 -> #0C0C0C -> #242426 (dark graphite)
      // Upper: #242426 -> #505055 (soft silver-grey zenith highlight)
      vec3 surfaceColor;
      if (h < 0.45) {
        float t = smoothstep(0.0, 0.45, h);
        surfaceColor = mix(uBackground, uDomeMid, t * t);
      } else {
        float t = smoothstep(0.45, 1.0, h);
        surfaceColor = mix(uDomeMid, uDomeHighlight, t * 0.9);
      }

      // Fresnel rim lighting along the upper horizon silhouette
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewDir);
      float nDotV = clamp(dot(normal, viewDir), 0.0, 1.0);
      float fresnel = pow(1.0 - nDotV, 3.2);

      // Concentrate rim light on the upper horizon (smoothly fade towards bottom)
      float rimMask = smoothstep(0.5, 0.98, h);
      vec3 rimGlow = uRimColor * fresnel * rimMask * 0.48;

      // Subtle directional zenith illumination from above-front
      vec3 lightDir = normalize(vec3(0.0, 0.85, 0.52));
      float diffuse = clamp(dot(normal, lightDir), 0.0, 1.0) * 0.18 * smoothstep(0.3, 1.0, h);

      vec3 finalColor = surfaceColor + rimGlow + diffuse * uDomeHighlight;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `,
};

export default function Globe() {
  const geometry = useMemo(() => {
    return new THREE.SphereGeometry(
      DOME_CONFIG.R,
      120,
      64,
      0,
      Math.PI * 2,
      0,
      (80 * Math.PI) / 180
    );
  }, []);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(GlobeShader.uniforms),
      vertexShader: GlobeShader.vertexShader,
      fragmentShader: GlobeShader.fragmentShader,
      side: THREE.FrontSide,
    });
  }, []);

  return <mesh geometry={geometry} material={material} raycast={() => null} />;
}
