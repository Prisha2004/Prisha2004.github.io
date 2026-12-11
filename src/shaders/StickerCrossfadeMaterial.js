import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';

/**
 * Smoothly crossfades two transparent die-cut sticker textures (uTexA -> uTexB)
 * using premultiplied alpha blending for artifact-free pose transitions.
 */
const StickerCrossfadeMaterial = shaderMaterial(
  {
    uTexA: null,
    uTexB: null,
    uBlend: 0.0,
  },
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform sampler2D uTexA;
    uniform sampler2D uTexB;
    uniform float uBlend;
    varying vec2 vUv;

    void main() {
      vec4 a = texture2D(uTexA, vUv);
      vec4 b = texture2D(uTexB, vUv);

      // Premultiply before mixing to avoid dark fringes along die-cut sticker edges
      vec3 premulA = a.rgb * a.a;
      vec3 premulB = b.rgb * b.a;
      float alpha = mix(a.a, b.a, uBlend);

      if (alpha < 0.02) discard;

      vec3 rgb = mix(premulA, premulB, uBlend) / max(alpha, 0.0001);
      gl_FragColor = vec4(rgb, alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
);

extend({ StickerCrossfadeMaterial });

export default StickerCrossfadeMaterial;
