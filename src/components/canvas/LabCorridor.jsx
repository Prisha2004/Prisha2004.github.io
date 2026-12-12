import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import '../../shaders/InkRevealMaterial';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/portfolioData';
import {
  getPaperTexture,
  getDoorTextures,
  getWallDoodleTexture,
} from '../../utils/sketchTextures';
import AnimatedAvatarSticker from './AnimatedAvatarSticker';
import { soundEngine } from '../../utils/soundEngine';

const FONT_REGULAR = `${import.meta.env.BASE_URL}fonts/CabinSketch-Regular.ttf`;
const FONT_BOLD = `${import.meta.env.BASE_URL}fonts/CabinSketch-Bold.ttf`;

const CORRIDOR_LOOP = 64;

const DOOR_DEFS = [
  { id: 'about', label: 'ABOUT', subtitle: 'Latent Sky & Story', z: -5.5, x: -3.75, side: -1, accent: '#2563eb' },
  { id: 'gallery', label: 'PROJECTS', subtitle: 'Systems & Code', z: -7.5, x: 3.75, side: 1, accent: '#d97706' },
  { id: 'studio', label: 'RESEARCH', subtitle: '5 IEEE / Springer Papers', z: -16.5, x: -3.0, side: -1, accent: '#0d9488' },
  { id: 'contact', label: 'CONTACT', subtitle: 'Signal Pier & Links', z: -19.5, x: 3.0, side: 1, accent: '#7c3aed' },
];

/** Entrance double-doors before entering the lab corridor */
const EntranceGate = ({ onEnter }) => {
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [opening, setOpening] = useState(false);

  const sketchTex = useMemo(() => getDoorTextures('ENTRANCE', '#2563eb', false), []);
  const paintedTex = useMemo(() => getDoorTextures('ENTRANCE', '#2563eb', true), []);
  const leftMatRef = useRef();
  const rightMatRef = useRef();

  useEffect(() => {
    document.body.style.cursor = hovered && !opening ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, opening]);

  useFrame((_, delta) => {
    const target = hovered ? 1 : 0;
    if (leftMatRef.current) {
      leftMatRef.current.uProgress = THREE.MathUtils.lerp(leftMatRef.current.uProgress, target, delta * 5);
    }
    if (rightMatRef.current) {
      rightMatRef.current.uProgress = THREE.MathUtils.lerp(rightMatRef.current.uProgress, target, delta * 5);
    }
  });

  const handleEnterClick = (e) => {
    e.stopPropagation();
    if (opening) return;
    setOpening(true);
    soundEngine.playPaperClick();

    if (leftDoorRef.current && rightDoorRef.current) {
      gsap.to(leftDoorRef.current.rotation, { y: -Math.PI * 0.62, duration: 1.15, ease: 'power3.inOut' });
      gsap.to(rightDoorRef.current.rotation, { y: Math.PI * 0.62, duration: 1.15, ease: 'power3.inOut' });
    }
    setTimeout(() => {
      onEnter();
    }, 650);
  };

  return (
    <group position={[0, 0, 12]}>
      {/* Door Frame Arch */}
      <mesh position={[0, 2.25, -0.05]}>
        <boxGeometry args={[3.8, 0.18, 0.2]} />
        <meshBasicMaterial color="#1d2026" />
      </mesh>
      <mesh position={[-1.85, 0.25, -0.05]}>
        <boxGeometry args={[0.16, 4.15, 0.2]} />
        <meshBasicMaterial color="#1d2026" />
      </mesh>
      <mesh position={[1.85, 0.25, -0.05]}>
        <boxGeometry args={[0.16, 4.15, 0.2]} />
        <meshBasicMaterial color="#1d2026" />
      </mesh>

      {/* Left Door Leaf (hinged on left edge) */}
      <group ref={leftDoorRef} position={[-1.75, 0.2, 0]}>
        <mesh
          position={[0.875, 0, 0]}
          onClick={handleEnterClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <planeGeometry args={[1.75, 3.9]} />
          <inkRevealMaterial
            ref={leftMatRef}
            uSketchMap={sketchTex}
            uPaintedMap={paintedTex}
            uProgress={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Right Door Leaf (hinged on right edge) */}
      <group ref={rightDoorRef} position={[1.75, 0.2, 0]}>
        <mesh
          position={[-0.875, 0, 0]}
          onClick={handleEnterClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <planeGeometry args={[1.75, 3.9]} />
          <inkRevealMaterial
            ref={rightMatRef}
            uSketchMap={sketchTex}
            uPaintedMap={paintedTex}
            uProgress={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Floating Sign Seal */}
      <Float speed={2} rotationIntensity={0.04} floatIntensity={0.12}>
        <group
          position={[0, 0.35, 0.22]}
          onClick={handleEnterClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <mesh>
            <planeGeometry args={[2.5, 0.85]} />
            <meshBasicMaterial color={hovered ? '#2563eb' : '#1b1d22'} />
          </mesh>
          <Text position={[0, 0.1, 0.02]} font={FONT_BOLD} fontSize={0.26} color="#ffffff" anchorX="center" anchorY="middle">
            ENTER THE LAB
          </Text>
          <Text position={[0, -0.2, 0.02]} font={FONT_REGULAR} fontSize={0.14} color="#dbeafe" anchorX="center" anchorY="middle">
            {PROFILE.name} · AI & ML Portfolio
          </Text>
        </group>
      </Float>
    </group>
  );
};

/** Interactive Room Door along the Corridor Wall */
const CorridorDoor = ({ door, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const doorPivotRef = useRef();
  const matRef = useRef();

  const sketchTex = useMemo(() => getDoorTextures(door.label, door.accent, false), [door.label, door.accent]);
  const paintedTex = useMemo(() => getDoorTextures(door.label, door.accent, true), [door.label, door.accent]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uProgress = THREE.MathUtils.lerp(matRef.current.uProgress, hovered ? 1 : 0, delta * 5.5);
    }
    if (doorPivotRef.current) {
      // Left doors (hinge -0.95) rotate -0.22 to swing forward; right doors (hinge +0.95) rotate +0.22 to swing forward
      const targetRot = hovered ? door.side * 0.24 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(doorPivotRef.current.rotation.y, targetRot, delta * 5);
    }
  });

  // Angle doors toward the approaching camera, completely inside the ±5.2 corridor walls
  const wallX = door.x ?? door.side * 3.55;
  const facingY = door.side === -1 ? 0.44 : -0.44;
  const hingeX = door.side === -1 ? -0.95 : 0.95;
  const leafOffsetX = door.side === -1 ? 0.95 : -0.95;

  return (
    <group position={[wallX, -0.15, door.z]} rotation={[0, facingY, 0]}>
      {/* Luminous portal interior revealed when door cracks open */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[1.92, 3.56]} />
        <meshBasicMaterial color={hovered ? door.accent : '#e8e4da'} />
      </mesh>
      {/* Crisp ink portal border */}
      <mesh position={[0, 0, -0.07]}>
        <planeGeometry args={[2.12, 3.74]} />
        <meshBasicMaterial color={hovered ? door.accent : '#1d2026'} />
      </mesh>

      {/* Hinged Door Leaf (always swings forward toward viewer) */}
      <group ref={doorPivotRef} position={[hingeX, 0, 0]}>
        <mesh
          position={[leafOffsetX, 0, 0.02]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(door.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
        >
          <planeGeometry args={[1.9, 3.55]} />
          <inkRevealMaterial
            ref={matRef}
            uSketchMap={sketchTex}
            uPaintedMap={paintedTex}
            uProgress={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Sign Plaque Above Door */}
      <group position={[0, 2.28, 0.05]}>
        <mesh position={[0, -0.12, -0.02]}>
          <planeGeometry args={[2.2, 0.78]} />
          <meshBasicMaterial color="#fbf9f3" />
        </mesh>
        <Text font={FONT_BOLD} fontSize={0.42} color={hovered ? door.accent : '#181a20'} anchorX="center" anchorY="middle">
          {door.label}
        </Text>
        <Text position={[0, -0.34, 0]} font={FONT_REGULAR} fontSize={0.18} color="#525866" anchorX="center" anchorY="middle">
          {door.subtitle}
        </Text>
      </group>
    </group>
  );
};

/** Split-Letter 3D Hero Typography that parts as camera approaches */
const HeroTypography = () => {
  const { camera } = useThree();
  const groupRef = useRef();
  const letterRefs = useRef([]);
  const worldVec = useMemo(() => new THREE.Vector3(), []);

  const letters = useMemo(
    () => [
      { char: 'P', x: -0.92, split: -1.1 },
      { char: 'R', x: -0.54, split: -0.65 },
      { char: 'I', x: -0.2, split: -0.25 },
      { char: 'S', x: 0.14, split: 0.25 },
      { char: 'H', x: 0.54, split: 0.65 },
      { char: 'A', x: 0.94, split: 1.1 },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.getWorldPosition(worldVec);
    const dist = camera.position.z - worldVec.z;

    let factor = 0;
    if (dist < 4 && dist > -3) {
      factor = 1 - Math.abs(dist - 0.5) / 3.5;
      factor = Math.max(0, Math.min(1, factor));
    }

    const t = state.clock.elapsedTime;
    letterRefs.current.forEach((ref, i) => {
      if (!ref) return;
      const item = letters[i];
      ref.position.x = THREE.MathUtils.lerp(ref.position.x, item.x + item.split * factor * 0.85, 0.1);
      ref.position.y = 0.56 + Math.sin(t * 1.1 + i * 0.6) * 0.02;
    });
  });

  return (
    <group ref={groupRef} position={[0, 1.0, 1.5]}>
      {letters.map((l, i) => (
        <Text
          key={l.char}
          ref={(el) => (letterRefs.current[i] = el)}
          position={[l.x, 0.56, 0]}
          font={FONT_BOLD}
          fontSize={0.56}
          color="#16181d"
          anchorX="center"
          anchorY="middle"
        >
          {l.char}
        </Text>
      ))}
      <Text position={[0, 0.16, 0]} font={FONT_REGULAR} fontSize={0.16} color="#2563eb" anchorX="center" anchorY="middle">
        {PROFILE.heroTagline}
      </Text>
      <Text position={[0, -0.04, 0]} font={FONT_REGULAR} fontSize={0.14} color="#4b5563" anchorX="center" anchorY="middle">
        {PROFILE.motto}
      </Text>
    </group>
  );
};

const LabCorridor = () => {
  const { hasEntered, enterLab, navigateToRoom, showMap, showDossier, overlayContent } = usePortfolio();
  const { camera } = useThree();

  const paperTex = useMemo(() => getPaperTexture(), []);
  const doodleTransformer = useMemo(() => getWallDoodleTexture('transformer'), []);
  const doodleTimeseries = useMemo(() => getWallDoodleTexture('timeseries'), []);
  const doodleCache = useMemo(() => getWallDoodleTexture('cache'), []);

  const scrollZ = useRef(hasEntered ? 6.5 : 18.5);
  const targetZ = useRef(hasEntered ? 6.5 : 18.5);
  const mouse = useRef({ x: 0, y: 0 });
  const touchY = useRef(0);

  // Smooth fly-in when entering through the doors
  useEffect(() => {
    if (hasEntered) {
      targetZ.current = 6.5;
    } else {
      scrollZ.current = 18.5;
      targetZ.current = 18.5;
      camera.position.set(0, 0.2, 18.5);
      camera.rotation.set(0, 0, 0);
    }
  }, [hasEntered, camera]);

  // Wheel & touch scroll navigation along corridor
  useEffect(() => {
    const isBlocked = () => !hasEntered || showMap || showDossier || Boolean(overlayContent);

    const onWheel = (e) => {
      if (isBlocked()) return;
      targetZ.current -= e.deltaY * 0.02;
      targetZ.current = Math.max(-28, Math.min(8.5, targetZ.current));
    };

    const onTouchStart = (e) => {
      if (e.touches.length === 1) touchY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (isBlocked() || e.touches.length !== 1) return;
      const dy = touchY.current - e.touches[0].clientY;
      touchY.current = e.touches[0].clientY;
      targetZ.current -= dy * 0.04;
      targetZ.current = Math.max(-28, Math.min(8.5, targetZ.current));
    };

    const onMouseMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [hasEntered, showMap, showDossier, overlayContent]);

  useFrame((_, delta) => {
    const smooth = 1 - Math.pow(0.015, delta);
    scrollZ.current = THREE.MathUtils.lerp(scrollZ.current, targetZ.current, smooth);

    const parallaxX = hasEntered ? mouse.current.x * 0.25 : mouse.current.x * 0.08;
    const parallaxY = hasEntered ? -mouse.current.y * 0.14 : -mouse.current.y * 0.04;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, parallaxX, smooth);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.22 + parallaxY, smooth);
    camera.position.z = scrollZ.current;

    camera.rotation.y = THREE.MathUtils.lerp(camera.rotation.y, -parallaxX * 0.14, smooth);
    camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, parallaxY * 0.12, smooth);
    camera.rotation.z = 0;
  });

  // Render two corridor shells for seamless depth
  const segments = [0, -CORRIDOR_LOOP];

  return (
    <group>
      {!hasEntered && <EntranceGate onEnter={enterLab} />}

      <HeroTypography />
      <AnimatedAvatarSticker
        position={[0, -0.92, 1.5]}
        size={[1.22, 1.47]}
        greetTrigger={hasEntered}
      />

      {/* Corridor Architecture */}
      {segments.map((zOffset, idx) => (
        <group key={idx} position={[0, 0, zOffset - 20]}>
          {/* Floor */}
          <mesh position={[0, -2.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10.6, CORRIDOR_LOOP + 12]} />
            <meshBasicMaterial map={paperTex} color="#f2efe7" />
          </mesh>
          {/* Ceiling */}
          <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10.6, CORRIDOR_LOOP + 12]} />
            <meshBasicMaterial map={paperTex} color="#f8f6f0" />
          </mesh>
          {/* Left Wall */}
          <mesh position={[-5.2, 0.4, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[CORRIDOR_LOOP + 12, 4.9]} />
            <meshBasicMaterial map={paperTex} color="#f9f7f2" />
          </mesh>
          {/* Right Wall */}
          <mesh position={[5.2, 0.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[CORRIDOR_LOOP + 12, 4.9]} />
            <meshBasicMaterial map={paperTex} color="#f9f7f2" />
          </mesh>
        </group>
      ))}

      {/* Hand-drawn AI/ML Wall Doodles */}
      <mesh position={[-5.12, 0.55, -2.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.2, 2.0]} />
        <meshBasicMaterial map={doodleTransformer} transparent />
      </mesh>
      <mesh position={[5.12, 0.55, -8.0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[3.2, 2.0]} />
        <meshBasicMaterial map={doodleTimeseries} transparent />
      </mesh>
      <mesh position={[-5.12, 0.55, -14.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.2, 2.0]} />
        <meshBasicMaterial map={doodleCache} transparent />
      </mesh>

      {/* Four Interactive Room Doors */}
      {DOOR_DEFS.map((door) => (
        <CorridorDoor key={door.id} door={door} onSelect={navigateToRoom} />
      ))}

      {/* Subtle end-of-hallway prompt */}
      <group position={[0, 0.3, -30]}>
        <Text font={FONT_BOLD} fontSize={0.42} color="#1e293b" anchorX="center" anchorY="middle">
          END OF HALLWAY
        </Text>
        <Text position={[0, -0.42, 0]} font={FONT_REGULAR} fontSize={0.2} color="#64748b" anchorX="center" anchorY="middle">
          Scroll back or open the Blueprint Map to teleport
        </Text>
      </group>
    </group>
  );
};

export default LabCorridor;
