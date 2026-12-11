import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';

/**
 * Custom GLSL Ink-Wash Reveal Material.
 * Cross-dissolves a monochrome ink sketch texture into its painted watercolor
 * counterpart along organic procedural value-noise contours.
 */
const InkRevealMaterial = shaderMaterial(
  {
    uSketchMap: null,
    uPaintedMap: null,
    uProgress: 0.0,
    uOpacity: 1.0,
    uTint: new THREE.Color('#ffffff'),
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform sampler2D uSketchMap;
    uniform sampler2D uPaintedMap;
    uniform float uProgress;
    uniform float uOpacity;
    uniform vec3 uTint;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.05;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec4 sketch = texture2D(uSketchMap, vUv);
      vec4 painted = texture2D(uPaintedMap, vUv);

      float n = fbm(vUv * 6.5);
      float radial = distance(vUv, vec2(0.5)) * 0.55;
      float maskField = n * 0.72 + radial * 0.28;

      float edge = smoothstep(uProgress - 0.16, uProgress + 0.04, maskField);
      vec4 blended = mix(painted, sketch, edge);

      if (blended.a < 0.05) discard;
      gl_FragColor = vec4(blended.rgb * uTint, blended.a * uOpacity);
    }
  `
);

extend({ InkRevealMaterial });

export default InkRevealMaterial;
