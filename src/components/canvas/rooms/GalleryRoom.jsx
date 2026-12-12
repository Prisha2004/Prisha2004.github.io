import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import '../../../shaders/InkRevealMaterial';
import { usePortfolio } from '../../../context/PortfolioContext';
import { PROJECTS } from '../../../data/portfolioData';
import { getProjectPlateTextures, getPaperTexture } from '../../../utils/sketchTextures';

const FONT_REGULAR = `${import.meta.env.BASE_URL}fonts/CabinSketch-Regular.ttf`;
const FONT_BOLD = `${import.meta.env.BASE_URL}fonts/CabinSketch-Bold.ttf`;

const PLATE_SPACING = 3.7;

const ProjectPlate = ({ project, index, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef();
  const matRef = useRef();

  const sketchTex = useMemo(() => getProjectPlateTextures(project, false), [project]);
  const paintedTex = useMemo(() => getProjectPlateTextures(project, true), [project]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (matRef.current) {
      matRef.current.uProgress = THREE.MathUtils.lerp(matRef.current.uProgress, hovered ? 1 : 0, delta * 5.5);
    }
    if (groupRef.current) {
      // Gentle hanging sway on tension cable
      groupRef.current.rotation.z = Math.sin(t * 1.1 + index * 1.3) * 0.018;
      const targetY = hovered ? 0.16 : 0;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, delta * 6);
      const s = hovered ? 1.05 : 1.0;
      groupRef.current.scale.lerp(new THREE.Vector3(s, s, 1), delta * 6);
    }
  });

  const xPos = (index - (PROJECTS.length - 1) / 2) * PLATE_SPACING;

  return (
    <group position={[xPos, -0.45, 0]}>
      {/* Vertical suspension clip from wire */}
      <mesh position={[0, 1.84, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.45, 8]} />
        <meshBasicMaterial color="#1f2329" />
      </mesh>
      <mesh position={[0, 1.62, 0.02]}>
        <boxGeometry args={[0.26, 0.14, 0.08]} />
        <meshBasicMaterial color={hovered ? project.accent : '#1f2329'} />
      </mesh>

      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Backing card shadow */}
        <mesh position={[0.06, -0.06, -0.03]}>
          <planeGeometry args={[2.56, 3.2]} />
          <meshBasicMaterial color="#d8d2c5" transparent opacity={0.6} />
        </mesh>

        {/* Main Drafting Plate */}
        <mesh>
          <planeGeometry args={[2.56, 3.2]} />
          <inkRevealMaterial
            ref={matRef}
            uSketchMap={sketchTex}
            uPaintedMap={paintedTex}
            uProgress={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};

const GalleryRoom = () => {
  const { camera, size } = useThree();
  const { openOverlay, showMap, showDossier, overlayContent } = usePortfolio();
  const isMobile = size.width < 680;
  const paperTex = useMemo(() => getPaperTexture(), []);

  const maxPan = ((PROJECTS.length - 1) * PLATE_SPACING) / 2;
  const scrollX = useRef(0);
  const targetX = useRef(0);
  const touchX = useRef(0);

  useEffect(() => {
    camera.position.set(0, 0.25, 6.4);
    camera.rotation.set(0, 0, 0);
  }, [camera]);

  useEffect(() => {
    const isBlocked = () => showMap || showDossier || Boolean(overlayContent);

    const onWheel = (e) => {
      if (isBlocked()) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetX.current = Math.max(-maxPan - 1.2, Math.min(maxPan + 1.2, targetX.current + delta * 0.012));
    };

    const onTouchStart = (e) => {
      if (e.touches.length === 1) touchX.current = e.touches[0].clientX;
    };

    const onTouchMove = (e) => {
      if (isBlocked() || e.touches.length !== 1) return;
      const dx = touchX.current - e.touches[0].clientX;
      touchX.current = e.touches[0].clientX;
      targetX.current = Math.max(-maxPan - 1.2, Math.min(maxPan + 1.2, targetX.current + dx * 0.025));
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [maxPan, showMap, showDossier, overlayContent]);

  useFrame((_, delta) => {
    scrollX.current = THREE.MathUtils.lerp(scrollX.current, targetX.current, 1 - Math.pow(0.02, delta));
    camera.position.x = scrollX.current;
  });

  const handleSelectProject = (project) => {
    openOverlay({
      type: 'project',
      ...project,
    });
  };

  return (
    <group>
      <color attach="background" args={['#f6f3eb']} />
      <fog attach="fog" args={['#f6f3eb', 14, 34]} />

      {/* Backdrop drafting paper wall */}
      <mesh position={[0, 0, -3.5]}>
        <planeGeometry args={[48, 18]} />
        <meshBasicMaterial map={paperTex} color="#f5f2e9" />
      </mesh>

      {/* Gallery Header */}
      <Text
        position={[0, 2.72, -1]}
        font={FONT_BOLD}
        fontSize={isMobile ? 0.34 : 0.42}
        maxWidth={isMobile ? 4.4 : 7.2}
        textAlign="center"
        color="#16181d"
        anchorX="center"
        anchorY="middle"
      >
        SYSTEMS &amp; AI GALLERY
      </Text>
      <Text
        position={[0, 2.34, -1]}
        font={FONT_REGULAR}
        fontSize={isMobile ? 0.15 : 0.18}
        maxWidth={isMobile ? 4.2 : 6.8}
        textAlign="center"
        color="#525866"
        anchorX="center"
        anchorY="middle"
      >
        Scroll to pan across suspended blueprint plates · Click any card to inspect
      </Text>

      {/* Tension Suspension Wire */}
      <mesh position={[0, 1.62, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 36, 8]} />
        <meshBasicMaterial color="#1f2329" />
      </mesh>

      {/* Suspended Project Plates */}
      {PROJECTS.map((project, index) => (
        <ProjectPlate key={project.id} project={project} index={index} onSelect={handleSelectProject} />
      ))}
    </group>
  );
};

export default GalleryRoom;
