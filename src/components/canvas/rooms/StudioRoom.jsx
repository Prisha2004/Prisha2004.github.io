import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import '../../../shaders/InkRevealMaterial';
import { usePortfolio } from '../../../context/PortfolioContext';
import { PUBLICATIONS } from '../../../data/portfolioData';
import { getResearchScreenTexture, getPaperTexture } from '../../../utils/sketchTextures';

const FONT_REGULAR = `${import.meta.env.BASE_URL}fonts/CabinSketch-Regular.ttf`;
const FONT_BOLD = `${import.meta.env.BASE_URL}fonts/CabinSketch-Bold.ttf`;

const TOWER_RADIUS = 3.2;

const ResearchMonolith = ({ pub, index, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const matRef = useRef();
  const groupRef = useRef();

  const sketchTex = useMemo(() => getResearchScreenTexture(pub, false), [pub]);
  const paintedTex = useMemo(() => getResearchScreenTexture(pub, true), [pub]);

  const angle = (index / 4) * Math.PI * 2 + Math.floor(index / 4) * 0.45;
  const x = Math.sin(angle) * TOWER_RADIUS;
  const z = Math.cos(angle) * TOWER_RADIUS;
  const y = 1.25 - Math.floor(index / 4) * 2.4;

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
    if (groupRef.current) {
      const s = hovered ? 1.08 : 1.0;
      groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), delta * 7);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[x, y, z]}
      rotation={[0, angle, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(pub);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Monitor / Monolith Casing */}
      <mesh position={[0, 0, -0.14]}>
        <boxGeometry args={[2.55, 1.82, 0.24]} />
        <meshStandardMaterial color={hovered ? '#1e293b' : '#2b2f38'} roughness={0.8} />
      </mesh>
      {/* Screen Face */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[2.36, 1.62]} />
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

const StudioRoom = () => {
  const { camera } = useThree();
  const { openOverlay, showMap, showDossier, overlayContent } = usePortfolio();
  const paperTex = useMemo(() => getPaperTexture(), []);

  const towerRef = useRef();
  const isDragging = useRef(false);
  const lastX = useRef(0);
  const rotVel = useRef(0.18);
  const targetY = useRef(0.65);

  useEffect(() => {
    camera.position.set(0, 0.65, 9.2);
    camera.rotation.set(-0.02, 0, 0);
  }, [camera]);

  useEffect(() => {
    const isBlocked = () => showMap || showDossier || Boolean(overlayContent);

    const onDown = (e) => {
      if (isBlocked()) return;
      isDragging.current = true;
      lastX.current = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    };

    const onMove = (e) => {
      if (!isDragging.current || isBlocked()) return;
      const cx = e.clientX ?? e.touches?.[0]?.clientX ?? lastX.current;
      const dx = cx - lastX.current;
      lastX.current = cx;
      if (towerRef.current) {
        towerRef.current.rotation.y += dx * 0.008;
      }
      rotVel.current = dx * 0.03;
    };

    const onUp = () => {
      isDragging.current = false;
    };

    const onWheel = (e) => {
      if (isBlocked()) return;
      targetY.current = Math.max(-1.2, Math.min(3.2, targetY.current - e.deltaY * 0.005));
    };

    window.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchstart', onDown);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('wheel', onWheel);
    };
  }, [showMap, showDossier, overlayContent]);

  useFrame((_, delta) => {
    if (towerRef.current && !isDragging.current) {
      towerRef.current.rotation.y += rotVel.current * delta;
      rotVel.current = THREE.MathUtils.lerp(rotVel.current, 0.16, delta * 1.5);
    }
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY.current, delta * 4);
  });

  const handleSelectPub = (pub) => {
    openOverlay({
      type: 'publication',
      ...pub,
    });
  };

  return (
    <group>
      <color attach="background" args={['#f5f3ec']} />
      <fog attach="fog" args={['#f5f3ec', 14, 34]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[5, 8, 6]} intensity={0.8} />

      {/* Backdrop Paper Wall */}
      <mesh position={[0, 1, -9]}>
        <planeGeometry args={[42, 24]} />
        <meshBasicMaterial map={paperTex} color="#f3f0e7" />
      </mesh>

      {/* Header */}
      <Text position={[0, 4.35, -2]} font={FONT_BOLD} fontSize={0.48} maxWidth={8.5} textAlign="center" color="#16181d" anchorX="center" anchorY="middle">
        THE RESEARCH TOWER
      </Text>
      <Text position={[0, 3.92, -2]} font={FONT_REGULAR} fontSize={0.19} maxWidth={8.0} textAlign="center" color="#475569" anchorX="center" anchorY="middle">
        Drag to spin the tower · Scroll vertically · Click any screen to read paper or log
      </Text>

      {/* Rotating Central Spine + Research Monoliths */}
      <group ref={towerRef} position={[0, 0, -0.5]}>
        {/* Central Core Column */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 8.2, 16]} />
          <meshBasicMaterial color="#1f2329" wireframe transparent opacity={0.25} />
        </mesh>

        {PUBLICATIONS.map((pub, idx) => (
          <ResearchMonolith key={pub.id} pub={pub} index={idx} onSelect={handleSelectPub} />
        ))}
      </group>
    </group>
  );
};

export default StudioRoom;
