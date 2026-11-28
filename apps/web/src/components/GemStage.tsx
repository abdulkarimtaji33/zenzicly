'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial, OrbitControls, PerformanceMonitor } from '@react-three/drei';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

type Cut = string;

function gemGeometry(cut: Cut) {
  if (cut === 'cabochon') { const g = new THREE.SphereGeometry(1, 48, 32); g.scale(1.15, 0.62, 0.9); return g; }
  const seg = cut === 'emerald cut' ? 8 : cut === 'cushion' ? 8 : cut === 'pear' ? 10 : 16;
  const prof = [[0, 0.62], [0.52, 0.62], [0.92, 0.3], [1, 0.16], [1, 0.06], [0.7, -0.5], [0.34, -0.82], [0, -1]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(prof, seg);
  if (cut === 'oval') g.scale(1.22, 1, 0.88);
  if (cut === 'pear') g.scale(0.92, 1.05, 1.18);
  if (cut === 'emerald cut') { g.scale(1.1, 0.9, 0.82); g.rotateY(Math.PI / 8); }
  if (cut === 'cushion') g.rotateY(Math.PI / 8);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

function Stone({ color, cut, ior }: { color: string; cut: Cut; ior: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const geo = useMemo(() => gemGeometry(cut), [cut]);
  const cab = cut === 'cabochon';
  useFrame(({ pointer, clock }, dt) => {
    if (ref.current) { ref.current.rotation.y += dt * 0.35; ref.current.rotation.x = 0.35 + Math.sin(clock.elapsedTime * 0.5) * 0.06; }
    if (light.current) light.current.position.set(pointer.x * 4, pointer.y * 3 + 2, 3.5);
  });
  return (
    <>
      <pointLight ref={light} intensity={90} color="#fff1cf" distance={14} />
      <mesh ref={ref} geometry={geo} scale={1.55}>
        <MeshTransmissionMaterial color={color} ior={Math.min(2.4, Math.max(1.3, ior || 1.7))} thickness={cab ? 0.9 : 1.6} transmission={cab ? 0.55 : 1} roughness={cab ? 0.18 : 0.02}
          chromaticAberration={cab ? 0.02 : 0.09} anisotropicBlur={0.12} distortion={0.15} distortionScale={0.4} temporalDistortion={0.05} backside samples={6} resolution={512} attenuationColor={color} attenuationDistance={1.4} flatShading />
      </mesh>
    </>
  );
}

export default function GemStage({ color = '#2b49c9', cut = 'oval', ior = 1.77, height = 420 }: { color?: string; cut?: Cut; ior?: number; height?: number | string }) {
  const [dpr, setDpr] = useState(1.5);
  return (
    <div style={{ height, width: '100%', position: 'relative', touchAction: 'pan-y' }} role="img" aria-label={`Interactive 3D view of the stone. Drag to rotate.`}>
      <div className="absolute inset-0 rounded-[20px]" style={{ background: 'radial-gradient(60% 60% at 50% 55%, color-mix(in srgb,' + color + ' 28%, transparent), transparent 70%)' }} />
      <Canvas dpr={[1, dpr]} camera={{ position: [0, 0.4, 5], fov: 38 }} gl={{ alpha: true, antialias: true }}>
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <ambientLight intensity={0.4} />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={6} position={[0, 5, -2]} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={3} position={[-5, 1, 2]} scale={[3, 6, 1]} color="#ffe2b0" />
          <Lightformer form="rect" intensity={3} position={[5, -1, 2]} scale={[3, 6, 1]} color="#b5c8ff" />
          <Lightformer form="ring" intensity={4} position={[0, 0, 6]} scale={4} />
        </Environment>
        <Stone color={color} cut={cut} ior={ior} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
}
