import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

const ColorGradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    warmth: { value: 0.12 },
    vignetteIntensity: { value: 0.4 },
    vignetteRadius: { value: 0.8 },
  },

  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float warmth;
    uniform float vignetteIntensity;
    uniform float vignetteRadius;
    varying vec2 vUv;

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);

      // Warm color grading — shift toward amber
      color.r += warmth;
      color.g += warmth * 0.6;
      color.b -= warmth * 0.3;

      // Vignette
      vec2 center = vUv - 0.5;
      float dist = length(center);
      float vignette = smoothstep(vignetteRadius, vignetteRadius - 0.45, dist);
      color.rgb *= mix(1.0 - vignetteIntensity, 1.0, vignette);

      // Subtle contrast boost
      color.rgb = pow(color.rgb, vec3(1.05));

      gl_FragColor = clamp(color, 0.0, 1.0);
    }
  `,
};

export function createColorGradingPass(): ShaderPass {
  return new ShaderPass(ColorGradingShader);
}
