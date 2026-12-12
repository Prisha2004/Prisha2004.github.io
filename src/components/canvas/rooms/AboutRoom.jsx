import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { usePortfolio } from '../../../context/PortfolioContext';
import {
  PROFILE,
  ABOUT_HONORS,
  SKILLS_CONSTELLATION,
  EXPERIENCE,
} from '../../../data/portfolioData';
import { getCloudTexture } from '../../../utils/sketchTextures';
import AnimatedAvatarSticker from '../AnimatedAvatarSticker';
import { soundEngine } from '../../../utils/soundEngine';

const FONT_REGULAR = `${import.meta.env.BASE_URL}fonts/CabinSketch-Regular.ttf`;
const FONT_BOLD = `${import.meta.env.BASE_URL}fonts/CabinSketch-Bold.ttf`;

/** Procedural 3D Origami Paper Airplane */
const OrigamiPlane = ({ bankRef, pitchRef }) => {
  const groupRef = useRef();

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    // Classic origami dart vertices
    const vertices = new Float32Array([
      // Left wing
      0, 0, -0.85,
      -0.75, 0.08, 0.55,
      -0.12, 0.04, 0.5,
      // Right wing
      0, 0, -0.85,
      0.12, 0.04, 0.5,
      0.75, 0.08, 0.55,
      // Left keel
      0, 0, -0.85,
      -0.12, 0.04, 0.5,
      0, -0.24, 0.45,
      // Right keel
      0, 0, -0.85,
      0, -0.24, 0.45,
      0.12, 0.04, 0.5,
    ]);
    geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = -0.58 + Math.sin(t * 2.2) * 0.04;
    groupRef.current.rotation.z = -bankRef.current * 1.6;
    groupRef.current.rotation.x = 0.08 + pitchRef.current * 1.5;
  });

  return (
    <group ref={groupRef} position={[0, -0.58, -1.8]} scale={0.78}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#fbf8f0" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[geometry]} />
        <lineBasicMaterial color="#1f2329" />
      </lineSegments>
    </group>
  );
};

/** Interactive Honor Card in the Sky */
const HonorSkyCard = ({ position, badge, count, title, accent, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef();

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      const s = hovered ? 1.07 : 1.0;
      meshRef.current.scale.lerp(new THREE.Vector3(s, s, 1), delta * 8);
    }
  });

  return (
    <Float speed={1.8} rotationIntensity={0.04} floatIntensity={0.2}>
      <group
        ref={meshRef}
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
        {/* Outer frame */}
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[2.9, 2.25]} />
          <meshBasicMaterial color={hovered ? accent : '#1d2026'} />
        </mesh>
        {/* Paper face */}
        <mesh>
          <planeGeometry args={[2.76, 2.11]} />
          <meshBasicMaterial color={hovered ? '#fdfcf7' : '#f5f1e6'} />
        </mesh>
        <Text position={[0, 0.72, 0.02]} font={FONT_BOLD} fontSize={0.22} color={accent} anchorX="center" anchorY="middle">
          {badge}
        </Text>
        <Text position={[0, 0.08, 0.02]} font={FONT_BOLD} fontSize={count.length > 6 ? 0.44 : 0.62} maxWidth={2.5} textAlign="center" color="#16181d" anchorX="center" anchorY="middle">
          {count}
        </Text>
        <Text position={[0, -0.45, 0.02]} font={FONT_REGULAR} fontSize={0.18} color="#4b5563" anchorX="center" anchorY="middle">
          {title}
        </Text>
        <Text position={[0, -0.8, 0.02]} font={FONT_BOLD} fontSize={0.16} color={hovered ? accent : '#1f2329'} anchorX="center" anchorY="middle">
          [ INSPECT DETAILS ]
        </Text>
      </group>
    </Float>
  );
};

/** Interactive Poppable Skill Orb/Balloon in Milestone 4 */
const SkillNode = ({ skill }) => {
  const [hovered, setHovered] = useState(false);
  const [popped, setPopped] = useState(false);
  const groupRef = useRef();

  const radius = skill.tier === 'large' ? 0.88 : skill.tier === 'medium' ? 0.68 : 0.54;

  useEffect(() => {
    if (!popped) return;
    const t = setTimeout(() => setPopped(false), 2800);
    return () => clearTimeout(t);
  }, [popped]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = skill.y + Math.sin(t * 1.2 + skill.x) * 0.18;
    const s = popped ? 1.28 : hovered ? 1.12 : 1.0;
    groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), delta * 8);
  });

  return (
    <group
      ref={groupRef}
      position={[skill.x, skill.y, skill.z]}
      onClick={(e) => {
        e.stopPropagation();
        soundEngine.playPop();
        setPopped(true);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Balloon / Neural Orb */}
      {!popped && (
        <>
          <mesh>
            <sphereGeometry args={[radius, 24, 24]} />
            <meshStandardMaterial
              color={hovered ? skill.color : '#f6f3eb'}
              roughness={0.65}
              metalness={0.05}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[radius * 1.04, 14, 14]} />
            <meshBasicMaterial color={skill.color} wireframe transparent opacity={hovered ? 0.55 : 0.25} />
          </mesh>
          {/* Balloon string */}
          <mesh position={[0, -radius - 0.55, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 6]} />
            <meshBasicMaterial color="#475569" />
          </mesh>
        </>
      )}
      <Text
        position={[0, popped ? 0 : 0.04, popped ? 0 : radius + 0.08]}
        font={FONT_BOLD}
        fontSize={popped ? 0.42 : radius * 0.34}
        color={popped ? skill.color : hovered ? '#ffffff' : '#181a20'}
        anchorX="center"
        anchorY="middle"
      >
        {skill.label}
      </Text>
      {popped && (
        <Text position={[0, -0.4, 0]} font={FONT_REGULAR} fontSize={0.2} color="#475569" anchorX="center" anchorY="middle">
          {skill.category}
        </Text>
      )}
    </group>
  );
};

const AboutRoom = () => {
  const { camera, size } = useThree();
  const { openOverlay, showMap, showDossier, overlayContent } = usePortfolio();
  const isMobile = size.width < 680;

  const cloudTextures = useMemo(() => [getCloudTexture(1), getCloudTexture(2), getCloudTexture(3)], []);
  const clouds = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 38; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      arr.push({
        x: side * (4.8 + (i % 4) * 2.1),
        y: -3.5 + ((i * 1.9) % 8.5),
        z: -6 - i * 3.8,
        scale: 2.6 + (i % 4) * 0.85,
        texIdx: i % 3,
      });
    }
    return arr;
  }, []);

  const scrollPos = useRef(0);
  const targetPos = useRef(0);
  const bankRef = useRef(0);
  const pitchRef = useRef(0);
  const worldRef = useRef();
  const touchY = useRef(0);

  useEffect(() => {
    camera.position.set(0, 0.3, 2);
    camera.rotation.set(0, 0, 0);
  }, [camera]);

  useEffect(() => {
    const isBlocked = () => showMap || showDossier || Boolean(overlayContent);

    const onWheel = (e) => {
      if (isBlocked()) return;
      targetPos.current = Math.max(0, Math.min(134, targetPos.current + e.deltaY * 0.045));
    };
    const onTouchStart = (e) => {
      if (e.touches.length === 1) touchY.current = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      if (isBlocked() || e.touches.length !== 1) return;
      const dy = touchY.current - e.touches[0].clientY;
      touchY.current = e.touches[0].clientY;
      targetPos.current = Math.max(0, Math.min(134, targetPos.current + dy * 0.09));
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [showMap, showDossier, overlayContent]);

  useFrame((_, delta) => {
    const prev = scrollPos.current;
    scrollPos.current = THREE.MathUtils.lerp(scrollPos.current, targetPos.current, 1 - Math.pow(0.02, delta));
    const speed = scrollPos.current - prev;

    bankRef.current = THREE.MathUtils.lerp(bankRef.current, Math.sin(scrollPos.current * 0.11) * 0.08 + speed * 0.1, delta * 5);
    pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, Math.sin(scrollPos.current * 0.16) * 0.03, delta * 5);

    if (worldRef.current) {
      worldRef.current.position.z = scrollPos.current;
    }

    camera.rotation.z = bankRef.current * 0.5;
    camera.rotation.x = pitchRef.current * 0.5;
  });

  const handleOpenHonor = (honorGroup) => {
    openOverlay({
      type: 'honors',
      badge: honorGroup.badge,
      title: honorGroup.title,
      subtitle: honorGroup.subtitle,
      items: honorGroup.items,
    });
  };

  return (
    <group>
      <color attach="background" args={['#eef4fa']} />
      <fog attach="fog" args={['#eef4fa', 12, 38]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 8, 6]} intensity={0.9} />

      <OrigamiPlane bankRef={bankRef} pitchRef={pitchRef} />

      <group ref={worldRef}>
        {/* Clouds */}
        {clouds.map((c, idx) => (
          <mesh key={idx} position={[c.x, c.y, c.z]}>
            <planeGeometry args={[c.scale * 2, c.scale]} />
            <meshBasicMaterial map={cloudTextures[c.texIdx]} transparent opacity={0.88} depthWrite={false} />
          </mesh>
        ))}

        {/* Milestone 1: Identity & Motto */}
        <group position={[0, 0.4, -12]} scale={isMobile ? 0.68 : 1}>
          <AnimatedAvatarSticker
            position={[-2.95, 0.25, 0]}
            size={[2.25, 2.72]}
            greetTrigger={true}
          />
          <Text position={[1.45, 0.95, 0]} font={FONT_BOLD} fontSize={0.6} color="#14161a" anchorX="center" anchorY="middle">
            {PROFILE.name.toUpperCase()}
          </Text>
          <Text position={[1.45, 0.3, 0]} font={FONT_REGULAR} fontSize={0.28} color="#2563eb" anchorX="center" anchorY="middle">
            {PROFILE.role}
          </Text>
          <Text position={[1.45, -0.25, 0]} font={FONT_BOLD} fontSize={0.32} color="#1f2937" anchorX="center" anchorY="middle">
            "{PROFILE.motto}"
          </Text>
          <Text position={[1.45, -0.82, 0]} font={FONT_REGULAR} fontSize={0.19} color="#4b5563" anchorX="center" anchorY="middle" maxWidth={4.2} textAlign="center">
            {PROFILE.education.institution} · CGPA {PROFILE.education.cgpa}
          </Text>
        </group>

        {/* Milestone 2: Interactive Honors & Research Cards */}
        <group position={[0, 0.4, -52]} scale={isMobile ? 0.65 : 1}>
          <Text position={[0, 2.6, 0]} font={FONT_BOLD} fontSize={0.72} color="#14161a" anchorX="center" anchorY="middle">
            RESEARCH & RECOGNITION
          </Text>
          <Text position={[0, 2.05, 0]} font={FONT_REGULAR} fontSize={0.24} color="#475569" anchorX="center" anchorY="middle">
            Click any card to read papers, hackathons & leadership impact
          </Text>

          <HonorSkyCard
            position={[-3.3, 0.1, 0]}
            badge="PUBLICATIONS"
            count="5"
            title="IEEE & Springer Papers"
            accent="#2563eb"
            onClick={() => handleOpenHonor(ABOUT_HONORS.publications)}
          />
          <HonorSkyCard
            position={[0, 0.3, 0.4]}
            badge="HACKATHONS"
            count="Runner-up"
            title="Zynga · Top 10 of 700+"
            accent="#d97706"
            onClick={() => handleOpenHonor(ABOUT_HONORS.hackathons)}
          />
          <HonorSkyCard
            position={[3.3, 0.1, 0]}
            badge="LEADERSHIP"
            count="300+"
            title="TnP Head & GDSC Mentor"
            accent="#0d9488"
            onClick={() => handleOpenHonor(ABOUT_HONORS.leadership)}
          />
        </group>

        {/* Milestone 3: Journey Islands */}
        <group position={[0, 0.4, -90]}>
          <Text position={[0, 2.75, 0]} font={FONT_BOLD} fontSize={0.72} color="#14161a" anchorX="center" anchorY="middle">
            JOURNEY TIMELINE
          </Text>
          <Text position={[0, 2.2, 0]} font={FONT_REGULAR} fontSize={0.24} color="#475569" anchorX="center" anchorY="middle">
            From foundational research at IGDTUW to production systems at HSBC
          </Text>

          {[
            {
              x: -3.5,
              period: '2022 – 2026',
              title: 'IGDTUW · B.Tech AI + ECE',
              sub: 'CGPA 8.7/10 · Head of TnP Cell · GDSC Core',
              color: '#2563eb',
            },
            {
              x: 0,
              period: 'APR – JUL 2025',
              title: 'IGDTUW ML Research Intern',
              sub: EXPERIENCE[1].highlights[0],
              color: '#0d9488',
            },
            {
              x: 3.5,
              period: 'FEB – AUG 2026',
              title: 'HSBC · GFR–DET Analyst Intern',
              sub: '+35% Oracle/SQL ingestion · -40% reporting cycle',
              color: '#d97706',
            },
          ].map((item, idx) => (
            <Float key={idx} speed={1.5 + idx * 0.2} floatIntensity={0.2} rotationIntensity={0.02}>
              <group position={[item.x, 0.1, idx === 1 ? 0.5 : 0]}>
                <mesh position={[0, 0, -0.02]}>
                  <planeGeometry args={[3.15, 2.4]} />
                  <meshBasicMaterial color={item.color} />
                </mesh>
                <mesh>
                  <planeGeometry args={[3.02, 2.27]} />
                  <meshBasicMaterial color="#fbf9f2" />
                </mesh>
                <Text position={[0, 0.72, 0.02]} font={FONT_BOLD} fontSize={0.22} color={item.color} anchorX="center" anchorY="middle">
                  {item.period}
                </Text>
                <Text position={[0, 0.22, 0.02]} font={FONT_BOLD} fontSize={0.24} color="#16181d" anchorX="center" anchorY="middle" maxWidth={2.6} textAlign="center">
                  {item.title}
                </Text>
                <Text position={[0, -0.45, 0.02]} font={FONT_REGULAR} fontSize={0.17} color="#475569" anchorX="center" anchorY="middle" maxWidth={2.65} textAlign="center">
                  {item.sub}
                </Text>
              </group>
            </Float>
          ))}
        </group>

        {/* Milestone 4: Interactive Skill Constellation */}
        <group position={[0, -1.6, -126]}>
          <Text position={[0, 5.6, 0]} font={FONT_BOLD} fontSize={0.76} color="#14161a" anchorX="center" anchorY="middle">
            TECHNICAL TOOLKIT
          </Text>
          <Text position={[0, 5.0, 0]} font={FONT_REGULAR} fontSize={0.24} color="#475569" anchorX="center" anchorY="middle">
            Click any floating node to pop & inspect category
          </Text>

          {SKILLS_CONSTELLATION.map((skill) => (
            <SkillNode key={skill.label} skill={skill} />
          ))}
        </group>
      </group>
    </group>
  );
};

export default AboutRoom;
