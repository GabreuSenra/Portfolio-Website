/**
 * Three.js adaptation of Malido's CC0 Absorption Based Stylized Water.
 * https://godotshaders.com/shader/absorption-based-stylized-water/
 * Absorption, depth edges, refraction, Fresnel, ripples and caustics are
 * reimplemented for WebGL and orthographic cameras with procedural noise.
 * Optional bounded SSR uses a sky fallback for off-screen reflections.
 */
const waves = /* glsl */ `
  uniform float uTime;
  float waveHeight(vec2 p) {
    return sin(dot(p, vec2(0.62, 0.28)) + uTime * 1.1) * 0.075
      + sin(dot(p, vec2(-0.32, 0.83)) + uTime * 0.85) * 0.045
      + sin(dot(p, vec2(1.1, 0.9)) - uTime * 1.4) * 0.022;
  }
`;

export const waterVertexShader = /* glsl */ `
  ${waves}
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    world.y += waveHeight(world.xz);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const waterFragmentShader = /* glsl */ `
  ${waves}
  uniform sampler2D uScene;
  uniform sampler2D uDepth;
  uniform vec2 uResolution;
  uniform mat4 uInverseProjection;
  uniform mat4 uCameraWorld;
  uniform mat4 uView;
  uniform mat4 uProjection;
  uniform vec3 uPlayer;
  uniform vec2 uWakeDirection;
  uniform float uSpeed;
  uniform vec3 uAbsorption;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform float uDetailed;
  varying vec3 vWorld;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
      mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  vec3 worldAt(vec2 uv) {
    float depth = texture2D(uDepth, uv).r;
    vec4 view = uInverseProjection * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
    return (uCameraWorld * vec4(view.xyz / view.w, 1.0)).xyz;
  }
  float detailHeight(vec2 p) {
    return waveHeight(p) + noise(p * 2.3 + uTime * vec2(-0.18, 0.12)) * 0.045
      + noise(p * 4.6 + uTime * vec2(0.1, -0.15)) * 0.018;
  }
  float caustic(vec2 p) {
    p *= 1.4;
    p += vec2(sin(p.y + uTime * 0.4), cos(p.x + uTime * 0.3)) * 0.2;
    vec2 cell = floor(p), local = fract(p);
    float nearest = 8.0, second = 8.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 offset = vec2(float(x), float(y));
        vec2 id = cell + offset;
        vec2 seed = vec2(hash(id), hash(id + 31.9));
        vec2 point = 0.5 + 0.38 * sin(uTime * 0.45 + 6.283185 * seed);
        float distance = length(offset + point - local);
        if (distance < nearest) { second = nearest; nearest = distance; }
        else { second = min(second, distance); }
      }
    }
    return 1.0 - smoothstep(0.015, 0.11, second - nearest);
  }
  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec3 floorWorld = worldAt(uv);
    float depth = max(vWorld.y - floorWorld.y, 0.0);
    float e = 0.09;
    vec3 normal = normalize(vec3(
      detailHeight(vWorld.xz - vec2(e, 0)) - detailHeight(vWorld.xz + vec2(e, 0)),
      2.0 * e,
      detailHeight(vWorld.xz - vec2(0, e)) - detailHeight(vWorld.xz + vec2(0, e))));
    vec3 viewDir = normalize(mat3(uCameraWorld) * vec3(0, 0, 1));
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    vec2 refractedUV = clamp(uv + normal.xz * 0.018 * min(depth, 2.0), vec2(0.002), vec2(0.998));
    vec3 refractedFloor = worldAt(refractedUV);
    if (refractedFloor.y > vWorld.y - 0.02) {
      refractedUV = uv;
      refractedFloor = floorWorld;
    }
    float waterDepth = max(vWorld.y - refractedFloor.y, 0.0);
    vec3 transmission = exp(-uAbsorption * waterDepth);
    vec3 bed = texture2D(uScene, refractedUV).rgb;
    float depthBlend = 1.0 - exp(-waterDepth * 0.18);
    vec3 color = bed * transmission;
    color = mix(color, mix(uShallowColor, uDeepColor, depthBlend), depthBlend * 0.8 + 0.12);
    color += vec3(0.32, 0.48, 0.32) * caustic(refractedFloor.xz * 1.1) * exp(-waterDepth * 0.32) * 0.2;

    vec3 reflection = mix(vec3(0.35, 0.65, 0.72), vec3(0.74, 0.86, 0.8), fresnel);
    if (uDetailed > 0.5) {
      vec3 viewPosition = (uView * vec4(vWorld, 1.0)).xyz;
      vec3 ray = normalize(mat3(uView) * reflect(-viewDir, normal));
      vec3 probe = viewPosition;
      for (int i = 0; i < 16; i++) {
        float stepSize = 0.22 + float(i) * 0.12;
        probe += ray * stepSize;
        vec4 clip = uProjection * vec4(probe, 1.0);
        vec2 sampleUV = clip.xy / clip.w * 0.5 + 0.5;
        if (min(sampleUV.x, sampleUV.y) < 0.01 || max(sampleUV.x, sampleUV.y) > 0.99) break;
        vec3 hitWorld = worldAt(sampleUV);
        float separation = (uView * vec4(hitWorld, 1.0)).z - probe.z;
        if (separation > 0.0 && separation < stepSize * 1.5 && hitWorld.y > 0.05) {
          vec2 edge = smoothstep(vec2(0), vec2(0.15), sampleUV) * (1.0 - smoothstep(vec2(0.85), vec2(1), sampleUV));
          reflection = mix(reflection, texture2D(uScene, sampleUV).rgb, edge.x * edge.y * 0.65);
          break;
        }
      }
    }
    color = mix(color, reflection, 0.12 + fresnel * 0.5);
    vec3 sunDirection = normalize(vec3(-0.5, 0.85, -0.3));
    float sun = pow(max(dot(normal, normalize(sunDirection + viewDir)), 0.0), 240.0);
    float glint = smoothstep(0.78, 0.94, noise(vWorld.xz * 5.0 + uTime * 0.2));
    color += vec3(1.0, 0.87, 0.58) * sun * glint * 0.28;

    float foamNoise = noise(vWorld.xz * 3.0 + vec2(uTime * 0.3, -uTime * 0.22));
    float shore = 1.0 - smoothstep(0.025, 0.11 + foamNoise * 0.07, depth);
    float foam = shore * smoothstep(0.28, 0.64, foamNoise + sin(depth * 15.0 - uTime * 1.8) * 0.15) * 0.7;
    float playerDistance = length(vWorld.xz - uPlayer.xz);
    float ripple = pow(0.5 + 0.5 * sin(playerDistance * 13.0 - uTime * 4.0), 10.0);
    ripple *= (1.0 - smoothstep(0.65, 2.5, playerDistance)) * smoothstep(0.35, 0.8, playerDistance);
    foam = max(foam, ripple * 0.45);
    vec2 relative = vWorld.xz - uPlayer.xz;
    float behind = -dot(relative, uWakeDirection);
    float lateral = abs(dot(relative, vec2(-uWakeDirection.y, uWakeDirection.x)));
    float wake = 1.0 - smoothstep(0.06, 0.24, abs(lateral - behind * 0.28));
    wake *= smoothstep(0.6, 1.3, behind) * (1.0 - smoothstep(1.5, 5.5, behind));
    foam = max(foam, wake * uSpeed * (0.35 + foamNoise * 0.4));
    color = mix(color, vec3(0.88, 0.98, 0.91), clamp(foam, 0.0, 0.95));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
