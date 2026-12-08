import { useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { waterVertexShader, waterFragmentShader } from './waterShaders';
import { WATER_SIZE } from './worldLayout';

interface OceanWaterProps {
  playerPosition: MutableRefObject<THREE.Vector3>;
  detailed: boolean;
}

export default function OceanWater({ playerPosition, detailed }: OceanWaterProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const previousPosition = useRef(new THREE.Vector3());
  const { size } = useThree();
  const target = useMemo(() => {
    const buffer = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true,
    });
    buffer.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
    return buffer;
  }, []);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScene: { value: target.texture }, uDepth: { value: target.depthTexture },
    uResolution: { value: new THREE.Vector2() },
    uInverseProjection: { value: new THREE.Matrix4() },
    uCameraWorld: { value: new THREE.Matrix4() },
    uView: { value: new THREE.Matrix4() }, uProjection: { value: new THREE.Matrix4() },
    uPlayer: { value: new THREE.Vector3() }, uDetailed: { value: 1 },
    uWakeDirection: { value: new THREE.Vector2(0, 1) }, uSpeed: { value: 0 },
    uAbsorption: { value: new THREE.Vector3(0.58, 0.15, 0.075) },
    uDeepColor: { value: new THREE.Color('#084d6a') },
    uShallowColor: { value: new THREE.Color('#2db4a6') },
  }), [target]);

  useEffect(() => {
    const scale = Math.min(detailed ? 1 : 0.65, 1440 / size.width, 1000 / size.height);
    target.setSize(Math.max(1, Math.round(size.width * scale)), Math.max(1, Math.round(size.height * scale)));
  }, [size.width, size.height, detailed, target]);
  useEffect(() => () => { target.dispose(); target.depthTexture.dispose(); }, [target]);

  // Capture and final pass must use the same updated camera. Positive priority
  // takes over R3F's render loop. Hide water to avoid framebuffer feedback.
  useFrame(({ gl, scene, camera, clock }, delta) => {
    if (!mesh.current) return;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uPlayer.value.copy(playerPosition.current);
    const dx = playerPosition.current.x - previousPosition.current.x;
    const dz = playerPosition.current.z - previousPosition.current.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 0.0001) uniforms.uWakeDirection.value.set(dx / distance, dz / distance);
    uniforms.uSpeed.value = THREE.MathUtils.damp(uniforms.uSpeed.value, Math.min(distance / Math.max(delta, 0.001) / 9, 1), 4, delta);
    previousPosition.current.copy(playerPosition.current);
    uniforms.uDetailed.value = detailed ? 1 : 0;
    uniforms.uResolution.value.set(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio());
    camera.updateMatrixWorld();
    uniforms.uInverseProjection.value.copy(camera.projectionMatrixInverse);
    uniforms.uCameraWorld.value.copy(camera.matrixWorld);
    uniforms.uView.value.copy(camera.matrixWorldInverse);
    uniforms.uProjection.value.copy(camera.projectionMatrix);
    const previousTarget = gl.getRenderTarget();
    const updateShadows = gl.shadowMap.autoUpdate;
    mesh.current.visible = false;
    try {
      gl.setRenderTarget(target);
      gl.clear();
      gl.render(scene, camera);
    } finally {
      mesh.current.visible = true;
      gl.setRenderTarget(previousTarget);
    }
    gl.shadowMap.autoUpdate = false;
    try { gl.render(scene, camera); }
    finally { gl.shadowMap.autoUpdate = updateShadows; }
  }, 1);

  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
      <planeGeometry args={[WATER_SIZE, WATER_SIZE, 200, 200]} />
      <shaderMaterial uniforms={uniforms} vertexShader={waterVertexShader} fragmentShader={waterFragmentShader} />
    </mesh>
  );
}
