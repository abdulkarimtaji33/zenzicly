'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, PerformanceMonitor } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLYPH, PLANET_COLOR } from './ui';

export interface SkyPlanet { planet: string; tropical: number; sign: string; degreeInSign: number; nakshatra: string; retrograde?: boolean }
const R = 20;
const EPS = (23.4393 * Math.PI) / 180;
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

/** Position on the celestial sphere for an ecliptic longitude (degrees), in a frame where +Y is the celestial pole. */
const ecl = (lonDeg: number, r = R): [number, number, number] => {
  const l = (lonDeg * Math.PI) / 180;
  return [Math.cos(l) * r, Math.sin(l) * Math.sin(EPS) * r, -Math.sin(l) * Math.cos(EPS) * r];
};

export function useCapability() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const weak = (nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4 || nav.connection?.saveData;
    let gl = false;
    try { gl = !!document.createElement('canvas').getContext('webgl2'); } catch { gl = false; }
    setOk(!reduce && !weak && gl);
  }, []);
  return ok;
}

function gmstDeg(jdUt: number) { return (((280.46061837 + 360.98564736629 * (jdUt - 2451545.0)) % 360) + 360) % 360; }
const jdOf = (d: Date) => d.getTime() / 86400000 + 2440587.5;

function Stars({ count = 6500 }: { count?: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const pos = new Float32Array(count * 3), size = new Float32Array(count), ph = new Float32Array(count), col = new Float32Array(count * 3);
    // galactic plane (tilted ~62.9deg to the equator) gets a denser band of faint stars
    const gal = new THREE.Matrix4().makeRotationX((62.9 * Math.PI) / 180);
    for (let i = 0; i < count; i++) {
      let v: THREE.Vector3;
      if (i < count * 0.35) { const a = rnd() * 6.283, h = (rnd() + rnd() + rnd() - 1.5) * 0.28; v = new THREE.Vector3(Math.cos(a), h, Math.sin(a)).normalize().applyMatrix4(gal); }
      else { const u = rnd() * 2 - 1, a = rnd() * 6.283, q = Math.sqrt(1 - u * u); v = new THREE.Vector3(q * Math.cos(a), u, q * Math.sin(a)); }
      pos.set([v.x * 60, v.y * 60, v.z * 60], i * 3);
      const bright = Math.pow(rnd(), 6);
      size[i] = 2.2 + bright * 9; ph[i] = rnd() * 6.28;
      const warm = rnd();
      col.set(warm > 0.7 ? [1, 0.88, 0.7] : warm > 0.35 ? [0.82, 0.88, 1] : [1, 1, 1], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    return g;
  }, [count]);
  useFrame(({ clock, gl }) => { if (mat.current) { mat.current.uniforms.uTime.value = clock.elapsedTime; mat.current.uniforms.uPx.value = gl.getPixelRatio(); } });
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} transparent depthWrite={false} blending={THREE.AdditiveBlending}
        uniforms={{ uTime: { value: 0 }, uPx: { value: 1 } }}
        vertexShader={`attribute float aSize; attribute float aPhase; attribute vec3 aColor; uniform float uTime; uniform float uPx; varying vec3 vC; varying float vA;
          void main(){ vC=aColor; vA=0.55+0.45*sin(uTime*1.6+aPhase); vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=aSize*uPx*(0.85+0.3*vA); gl_Position=projectionMatrix*mv; }`}
        fragmentShader={`varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d); gl_FragColor=vec4(vC, a*a*vA); }`} />
    </points>
  );
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function Ecliptic() {
  const ring = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 120 }, (_, i) => new THREE.Vector3(...ecl(i * 3))), true), 240, 0.06, 6, true), []);
  const ticks = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < 27; i++) { const a = ecl((i * 360) / 27, R), b = ecl((i * 360) / 27, R * 1.025); p.push(...a, ...b); }
    for (let i = 0; i < 12; i++) { const a = ecl(i * 30, R), b = ecl(i * 30, R * 1.06); p.push(...a, ...b); }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  }, []);
  return (
    <group>
      <mesh geometry={ring}><meshBasicMaterial color="#e9b65c" transparent opacity={0.55} /></mesh>
      <lineSegments geometry={ticks}><lineBasicMaterial color="#e9b65c" transparent opacity={0.55} /></lineSegments>
      {SIGNS.map((s, i) => (
        <Html key={s} position={ecl(i * 30 + 15, R * 1.1)} center style={{ pointerEvents: 'none' }} zIndexRange={[5, 0]}>
          <span className="eyebrow !text-[10px] !tracking-[0.3em] opacity-70 whitespace-nowrap">{s}</span>
        </Html>
      ))}
    </group>
  );
}

function PlanetOrb({ p, onHover }: { p: SkyPlanet; onHover: (p: SkyPlanet | null) => void }) {
  const tex = useMemo(() => glowTexture(), []);
  const col = PLANET_COLOR[p.planet] || '#fff';
  const big = p.planet === 'Sun' ? 1.6 : p.planet === 'Moon' ? 1.25 : 0.85;
  return (
    <group position={ecl(p.tropical)}>
      <sprite scale={[big * 3.4, big * 3.4, 1]}><spriteMaterial map={tex} color={col} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.85} /></sprite>
      <mesh onPointerOver={(e) => { e.stopPropagation(); onHover(p); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { onHover(null); document.body.style.cursor = ''; }}>
        <sphereGeometry args={[0.16 * big + 0.1, 16, 16]} /><meshBasicMaterial color={col} />
      </mesh>
      <Html center position={[0, -0.9 * big, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[6, 0]}>
        <span style={{ color: col, fontSize: 15, textShadow: '0 0 8px #000' }} aria-hidden>{GLYPH[p.planet]}</span>
      </Html>
    </group>
  );
}

function Rig({ planets, hours, baseTime, lat, lon, onHover, hover }: { planets: SkyPlanet[]; hours: number; baseTime: Date; lat: number; lon: number; onHover: (p: SkyPlanet | null) => void; hover: SkyPlanet | null }) {
  const sky = useRef<THREE.Group>(null);
  const obs = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();
  const look = useRef({ yaw: Math.PI, pitch: 0.8, ty: Math.PI, tp: 0.8, drag: false, lx: 0, ly: 0 });
  useEffect(() => {
    const el = gl.domElement; const L = look.current;
    const down = (e: PointerEvent) => { L.drag = true; L.lx = e.clientX; L.ly = e.clientY; };
    const up = () => { L.drag = false; };
    const move = (e: PointerEvent) => {
      if (L.drag) { L.ty -= (e.clientX - L.lx) * 0.004; L.tp = Math.max(-0.2, Math.min(1.3, L.tp + (e.clientY - L.ly) * 0.004)); L.lx = e.clientX; L.ly = e.clientY; }
    };
    el.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointermove', move); };
  }, [gl]);
  useFrame((_, dt) => {
    const L = look.current;
    L.yaw += (L.ty - L.yaw) * Math.min(1, dt * 5); L.pitch += (L.tp - L.pitch) * Math.min(1, dt * 5);
    camera.rotation.set(L.pitch, L.yaw, 0, 'YXZ');
    const t = new Date(baseTime.getTime() + hours * 3600_000);
    const lst = (gmstDeg(jdOf(t)) + lon) * (Math.PI / 180);
    if (sky.current) sky.current.rotation.y = lst;
    if (obs.current) obs.current.rotation.x = ((lat - 90) * Math.PI) / 180;
  });
  return (
    <group ref={obs}>
      <group ref={sky}>
        <Stars />
        <Ecliptic />
        {planets.map((p) => <PlanetOrb key={p.planet} p={p} onHover={onHover} />)}
      </group>
    </group>
  );
}

export default function LivingSky({ planets, hours = 0, time, lat, lon, height = '100%', onHover }: { planets: SkyPlanet[]; hours?: number; time?: string; lat?: number; lon?: number; height?: string | number; onHover?: (p: SkyPlanet | null) => void }) {
  const [hover, setHover] = useState<SkyPlanet | null>(null);
  const [dpr, setDpr] = useState(1.5);
  const base = useMemo(() => (time ? new Date(time) : new Date()), [time]);
  const place = useMemo(() => ({ lat: lat ?? 30, lon: lon ?? -new Date().getTimezoneOffset() / 4 }), [lat, lon]);
  return (
    <div style={{ height, width: '100%', position: 'relative', touchAction: 'pan-y' }} role="img"
      aria-label={`Live sky. ${planets.map((p) => `${p.planet} in ${p.sign} at ${Math.floor(p.degreeInSign)} degrees`).join('. ')}.`}>
      <Canvas dpr={[1, dpr]} camera={{ fov: 80, near: 0.1, far: 200, position: [0, 0, 0] }} gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}>
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <Rig planets={planets} hours={hours} baseTime={base} lat={place.lat} lon={place.lon} hover={hover} onHover={(p) => { setHover(p); onHover?.(p); }} />
      </Canvas>
      {hover && (
        <div className="glass absolute left-1/2 bottom-6 -translate-x-1/2 px-5 py-3 text-center pointer-events-none">
          <div className="display text-2xl" style={{ color: PLANET_COLOR[hover.planet] }}>{GLYPH[hover.planet]} {hover.planet}</div>
          <div className="mono text-[13px] text-dim">{hover.sign} {Math.floor(hover.degreeInSign)}&deg; &middot; {hover.nakshatra}{hover.retrograde ? ' · retrograde' : ''}</div>
        </div>
      )}
    </div>
  );
}
