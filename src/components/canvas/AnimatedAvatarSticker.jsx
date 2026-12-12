import { useRef, useState, useEffect, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import '../../shaders/StickerCrossfadeMaterial';
import { getDefaultAvatarTexture } from '../../utils/sketchTextures';
import { soundEngine } from '../../utils/soundEngine';

const BASE = import.meta.env.BASE_URL;

const POSE_FILES = {
  base: `${BASE}images/avatar-sticker.webp`,
  blink: `${BASE}images/avatar-sticker-blink.webp`,
  hair: `${BASE}images/avatar-sticker-hair.webp`,
  wave: `${BASE}images/avatar-sticker-wave.webp`,
  think: `${BASE}images/avatar-sticker-think.webp`,
};

const IDLE_ACTIONS = ['hair', 'think', 'wave'];

/**
 * Lifelike multi-action die-cut sticker:
 * - Independent natural eye blinks while idle (eyes only, relaxed mouth)
 * - Welcoming friendly wave on entering the lab
 * - Autonomous candid human micro-actions (adjusting hair, thoughtful chin-rest, warm wave)
 * - Smooth GLSL premultiplied crossfade + subtle cursor tracking & pose-specific body sway
 */
const AnimatedAvatarSticker = ({
  position = [0, 0, 0],
  size = [1.22, 1.47],
  greetTrigger = true,
  baseTilt = -0.03,
}) => {
  const groupRef = useRef();
  const matRef = useRef();
  const fallbackTex = useRef(getDefaultAvatarTexture());
  const texturesRef = useRef({
    base: fallbackTex.current,
    blink: fallbackTex.current,
    hair: fallbackTex.current,
    wave: fallbackTex.current,
    think: fallbackTex.current,
  });

  const [texturesReady, setTexturesReady] = useState(false);
  const currentPoseRef = useRef('base');
  const blendObjRef = useRef({ value: 0 });
  const activeTweenRef = useRef(null);
  const actionTimerRef = useRef(null);
  const lastActionIdxRef = useRef(-1);
  const mouseRef = useRef({ x: 0, y: 0 });
  const hasGreetedRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  // Preload all 5 aligned sticker textures
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let loadedCount = 0;
    const keys = Object.keys(POSE_FILES);

    keys.forEach((key) => {
      loader.load(
        POSE_FILES[key],
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          texturesRef.current[key] = tex;
          loadedCount += 1;
          if (loadedCount === keys.length) {
            setTexturesReady(true);
            if (matRef.current) {
              matRef.current.uTexA = texturesRef.current[currentPoseRef.current];
              matRef.current.uTexB = texturesRef.current[currentPoseRef.current];
              matRef.current.uBlend = 0;
            }
          }
        },
        undefined,
        () => {}
      );
    });
  }, []);

  // Smooth GLSL crossfade helper between any two human poses
  const transitionToPose = useCallback((nextPose, duration = 0.36) => {
    if (!matRef.current) return;
    if (currentPoseRef.current === nextPose) return;

    if (activeTweenRef.current) {
      activeTweenRef.current.kill();
    }

    const fromTex = texturesRef.current[currentPoseRef.current] || fallbackTex.current;
    const toTex = texturesRef.current[nextPose] || fallbackTex.current;

    matRef.current.uTexA = fromTex;
    matRef.current.uTexB = toTex;
    blendObjRef.current.value = 0;
    matRef.current.uBlend = 0;

    if (duration <= 0.08) {
      // Crisp natural blink swap
      matRef.current.uBlend = 1;
      matRef.current.uTexA = toTex;
      matRef.current.uBlend = 0;
      currentPoseRef.current = nextPose;
      return;
    }

    activeTweenRef.current = gsap.to(blendObjRef.current, {
      value: 1,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (matRef.current) {
          matRef.current.uBlend = blendObjRef.current.value;
        }
      },
      onComplete: () => {
        currentPoseRef.current = nextPose;
        if (matRef.current) {
          matRef.current.uTexA = toTex;
          matRef.current.uBlend = 0;
        }
      },
    });
  }, []);

  // Cursor tracking for organic head attention
  useEffect(() => {
    const onMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Greeting wave when entering the lab
  useEffect(() => {
    if (!greetTrigger || !texturesReady || hasGreetedRef.current) return;
    hasGreetedRef.current = true;

    const tStart = setTimeout(() => {
      transitionToPose('wave', 0.38);
      if (groupRef.current) {
        gsap.fromTo(
          groupRef.current.scale,
          { x: 0.94, y: 0.94, z: 1 },
          { x: 1.05, y: 1.05, z: 1, duration: 0.4, yoyo: true, repeat: 1, ease: 'power2.out' }
        );
      }
    }, 350);

    const tRelax = setTimeout(() => {
      transitionToPose('base', 0.42);
    }, 2600);

    return () => {
      clearTimeout(tStart);
      clearTimeout(tRelax);
    };
  }, [greetTrigger, texturesReady, transitionToPose]);

  // Independent natural eye blinking (ONLY when in relaxed 'base' pose)
  useEffect(() => {
    if (!texturesReady) return;
    let alive = true;
    let tWait;
    let tOpen;

    const scheduleBlink = () => {
      tWait = setTimeout(() => {
        if (!alive) return;
        if (currentPoseRef.current === 'base') {
          transitionToPose('blink', 0.05);
          tOpen = setTimeout(() => {
            if (!alive) return;
            if (currentPoseRef.current === 'blink') {
              transitionToPose('base', 0.05);
            }
            scheduleBlink();
          }, 150);
        } else {
          scheduleBlink();
        }
      }, 3000 + Math.random() * 2200);
    };

    scheduleBlink();
    return () => {
      alive = false;
      clearTimeout(tWait);
      clearTimeout(tOpen);
    };
  }, [texturesReady, transitionToPose]);

  // Autonomous candid human micro-actions (hair tuck, thinking, warm wave)
  useEffect(() => {
    if (!texturesReady || !greetTrigger) return;
    let alive = true;
    let tNext;
    let tReturn;

    const scheduleAction = () => {
      tNext = setTimeout(() => {
        if (!alive) return;
        let idx = Math.floor(Math.random() * IDLE_ACTIONS.length);
        if (idx === lastActionIdxRef.current) {
          idx = (idx + 1) % IDLE_ACTIONS.length;
        }
        lastActionIdxRef.current = idx;
        const action = IDLE_ACTIONS[idx];

        transitionToPose(action, 0.42);
        tReturn = setTimeout(() => {
          if (!alive) return;
          transitionToPose('base', 0.45);
          scheduleAction();
        }, 2600 + Math.random() * 800);
      }, 5200 + Math.random() * 3200);
    };

    // Start autonomous actions after initial greeting wave finishes
    actionTimerRef.current = setTimeout(scheduleAction, 3500);

    return () => {
      alive = false;
      clearTimeout(actionTimerRef.current);
      clearTimeout(tNext);
      clearTimeout(tReturn);
    };
  }, [texturesReady, greetTrigger, transitionToPose]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const pose = currentPoseRef.current;

    // Gentle breathing + float
    const breathY = Math.sin(t * 1.6) * 0.035;
    const breathScale = 1 + Math.sin(t * 1.9) * 0.01 + (hovered ? 0.04 : 0);

    groupRef.current.position.y = position[1] + breathY;
    groupRef.current.scale.lerp(new THREE.Vector3(breathScale, breathScale, 1), delta * 6);

    // Pose-aware body tilt & subtle cursor following
    let poseTiltZ = 0;
    let poseLookY = 0;
    if (pose === 'wave') {
      poseTiltZ = Math.sin(t * 5.2) * 0.045;
    } else if (pose === 'hair') {
      poseTiltZ = -0.045 + Math.sin(t * 2.2) * 0.015;
    } else if (pose === 'think') {
      poseTiltZ = 0.035;
      poseLookY = 0.08;
    }

    const targetRotY = mouseRef.current.x * 0.12 + poseLookY;
    const targetRotX = -mouseRef.current.y * 0.07;
    const targetRotZ = baseTilt + poseTiltZ + Math.sin(t * 1.0) * 0.015;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, delta * 4.5);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, delta * 4.5);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, delta * 4.5);
  });

  const handleClick = (e) => {
    e.stopPropagation();
    soundEngine.playChime();
    lastActionIdxRef.current = (lastActionIdxRef.current + 1) % IDLE_ACTIONS.length;
    const nextAction = IDLE_ACTIONS[lastActionIdxRef.current];
    transitionToPose(nextAction, 0.35);
    setTimeout(() => {
      if (currentPoseRef.current === nextAction) {
        transitionToPose('base', 0.42);
      }
    }, 2600);
  };

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, 0, baseTilt]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh>
        <planeGeometry args={size} />
        <stickerCrossfadeMaterial
          ref={matRef}
          uTexA={fallbackTex.current}
          uTexB={fallbackTex.current}
          uBlend={0}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export default AnimatedAvatarSticker;
