import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import '../../../shaders/InkRevealMaterial';
import { usePortfolio } from '../../../context/PortfolioContext';
import { PROFILE } from '../../../data/portfolioData';
import { getWaveTexture, getSignalCapsuleTexture, getPaperTexture } from '../../../utils/sketchTextures';

const FONT_REGULAR = `${import.meta.env.BASE_URL}fonts/CabinSketch-Regular.ttf`;
const FONT_BOLD = `${import.meta.env.BASE_URL}fonts/CabinSketch-Bold.ttf`;

const SignalCapsule = ({ position, label, accent, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef();
  const matRef = useRef();

  const sketchTex = useMemo(() => getSignalCapsuleTexture(label, accent, false), [label, accent]);
  const paintedTex = useMemo(() => getSignalCapsuleTexture(label, accent, true), [label, accent]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const phase = position[0] * 0.6;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 1.1 + phase) * 0.14;
      groupRef.current.rotation.z = Math.sin(t * 0.8 + phase) * 0.06;
      const s = hovered ? 1.12 : 1.0;
      groupRef.current.scale.lerp(new THREE.Vector3(s, s, 1), delta * 7);
    }
    if (matRef.current) {
      matRef.current.uProgress = THREE.MathUtils.lerp(matRef.current.uProgress, hovered ? 1 : 0, delta * 5.5);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh>
        <planeGeometry args={[2.0, 2.0]} />
        <inkRevealMaterial
          ref={matRef}
          uSketchMap={sketchTex}
          uPaintedMap={paintedTex}
          uProgress={0}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const ContactRoom = () => {
  const { camera, size } = useThree();
  const { openOverlay } = usePortfolio();
  const isMobile = size.width < 680;

  const paperTex = useMemo(() => getPaperTexture(), []);
  const waveTex0 = useMemo(() => getWaveTexture(0), []);
  const waveTex1 = useMemo(() => getWaveTexture(1), []);
  const waveRefs = useRef([]);
  const beaconRef = useRef();

  useEffect(() => {
    camera.position.set(0, 0.85, 5.2);
    camera.rotation.set(-0.08, 0, 0);
  }, [camera]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    waveRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y = -1.25 - idx * 0.18 + Math.sin(t * (0.9 + idx * 0.25) + idx) * 0.08;
      mesh.position.x = Math.sin(t * 0.35 + idx) * 0.4;
    });
    if (beaconRef.current) {
      beaconRef.current.rotation.y = t * 0.6;
    }
  });

  const openContactCard = () => {
    openOverlay({
      type: 'contact',
      title: 'Send a Direct Signal',
      email: PROFILE.email,
      phone: PROFILE.phone,
      location: PROFILE.location,
      links: PROFILE.links,
    });
  };

  return (
    <group>
      <color attach="background" args={['#f4f2eb']} />
      <fog attach="fog" args={['#f4f2eb', 14, 38]} />

      {/* Sky Backdrop */}
      <mesh position={[0, 3, -16]}>
        <planeGeometry args={[52, 24]} />
        <meshBasicMaterial map={paperTex} color="#f6f3ec" />
      </mesh>

      {/* Header */}
      <Text
        position={[0, isMobile ? 3.55 : 3.35, -3]}
        font={FONT_BOLD}
        fontSize={isMobile ? 0.44 : 0.62}
        maxWidth={isMobile ? 5.2 : 10}
        textAlign="center"
        color="#14161a"
        anchorX="center"
        anchorY="middle"
      >
        THE SIGNAL PIER
      </Text>
      <Text
        position={[0, isMobile ? 2.95 : 2.75, -3]}
        font={FONT_REGULAR}
        fontSize={isMobile ? 0.18 : 0.22}
        maxWidth={isMobile ? 4.8 : 9}
        textAlign="center"
        color="#475569"
        anchorX="center"
        anchorY="middle"
      >
        Open to AI/ML Engineering, LLM Systems &amp; Research Collaborations
      </Text>

      {/* Sketched Wireframe Lighthouse / Signal Beacon */}
      <group ref={beaconRef} position={[-6.2, 0.4, -10]}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.35, 0.72, 3.8, 8]} />
          <meshBasicMaterial color="#1f2329" wireframe />
        </mesh>
        <mesh position={[0, 3.3, 0]}>
          <octahedronGeometry args={[0.45, 0]} />
          <meshBasicMaterial color="#2563eb" wireframe />
        </mesh>
      </group>

      {/* Wooden Sketch Pier in Foreground */}
      <mesh position={[0, -1.35, 2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 5.2]} />
        <meshBasicMaterial map={paperTex} color="#e5dfd2" />
      </mesh>
      <mesh position={[-1.55, -1.33, 2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.08, 5.2]} />
        <meshBasicMaterial color="#1f2329" />
      </mesh>
      <mesh position={[1.55, -1.33, 2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.08, 5.2]} />
        <meshBasicMaterial color="#1f2329" />
      </mesh>

      {/* Animated Ink-Sketch Wave Layers (raycast disabled so they never block capsule clicks) */}
      {[0, 1, 2, 3].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => (waveRefs.current[idx] = el)}
          position={[0, -1.25 - idx * 0.18, -2 - idx * 2.8]}
          raycast={() => null}
        >
          <planeGeometry args={[36, 3.2]} />
          <meshBasicMaterial map={idx % 2 === 0 ? waveTex0 : waveTex1} transparent depthWrite={false} />
        </mesh>
      ))}

      {/* Floating Signal Capsules (2x2 on narrow mobile, horizontal arc on desktop) */}
      <SignalCapsule
        position={isMobile ? [-1.4, 1.55, -3.2] : [-3.4, 0.35, -3.5]}
        label="GITHUB"
        accent="#18181b"
        onClick={() => window.open(PROFILE.links.github, '_blank', 'noopener,noreferrer')}
      />
      <SignalCapsule
        position={isMobile ? [1.4, 1.55, -3.2] : [-1.1, 0.75, -5.2]}
        label="LINKEDIN"
        accent="#2563eb"
        onClick={() => window.open(PROFILE.links.linkedin, '_blank', 'noopener,noreferrer')}
      />
      <SignalCapsule
        position={isMobile ? [-1.4, -0.3, -2.6] : [1.2, 0.75, -5.2]}
        label="SCHOLAR"
        accent="#0d9488"
        onClick={() => window.open(PROFILE.links.scholar, '_blank', 'noopener,noreferrer')}
      />
      <SignalCapsule
        position={isMobile ? [1.4, -0.3, -2.6] : [3.4, 0.35, -3.5]}
        label="SIGNAL ME"
        accent="#d97706"
        onClick={openContactCard}
      />
    </group>
  );
};

export default ContactRoom;
