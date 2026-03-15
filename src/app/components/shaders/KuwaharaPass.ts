import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { Vector2 } from "three";

const KuwaharaShader = {
  uniforms: {
    tDiffuse: { value: null },
    resolution: { value: new Vector2(1, 1) },
    radius: { value: 4 },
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
    uniform vec2 resolution;
    uniform int radius;
    varying vec2 vUv;

    void main() {
      vec2 texel = 1.0 / resolution;
      int r = radius;

      // Compute mean and variance for 4 quadrants
      vec3 meanQ[4];
      float varQ[4];

      for (int q = 0; q < 4; q++) {
        meanQ[q] = vec3(0.0);
        varQ[q] = 0.0;
      }

      float count = 0.0;

      for (int j = -4; j <= 0; j++) {
        for (int i = -4; i <= 0; i++) {
          vec3 c = texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * texel).rgb;
          meanQ[0] += c;
          varQ[0] += dot(c, c);
        }
      }

      for (int j = -4; j <= 0; j++) {
        for (int i = 0; i <= 4; i++) {
          vec3 c = texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * texel).rgb;
          meanQ[1] += c;
          varQ[1] += dot(c, c);
        }
      }

      for (int j = 0; j <= 4; j++) {
        for (int i = -4; i <= 0; i++) {
          vec3 c = texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * texel).rgb;
          meanQ[2] += c;
          varQ[2] += dot(c, c);
        }
      }

      for (int j = 0; j <= 4; j++) {
        for (int i = 0; i <= 4; i++) {
          vec3 c = texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * texel).rgb;
          meanQ[3] += c;
          varQ[3] += dot(c, c);
        }
      }

      float n = float((4 + 1) * (4 + 1));

      float minVar = 1e10;
      vec3 result = vec3(0.0);

      for (int q = 0; q < 4; q++) {
        meanQ[q] /= n;
        varQ[q] = varQ[q] / n - dot(meanQ[q], meanQ[q]);
        if (varQ[q] < minVar) {
          minVar = varQ[q];
          result = meanQ[q];
        }
      }

      gl_FragColor = vec4(result, 1.0);
    }
  `,
};

export function createKuwaharaPass(): ShaderPass {
  return new ShaderPass(KuwaharaShader);
}
