import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

/**
 * Widens vertical FOV on narrow/portrait viewports so 3D rooms,
 * corridor doors, and headers stay cleanly framed on mobile devices.
 */
const ResponsiveCamera = () => {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const nextFov = aspect < 1 ? Math.min(82, Math.round(56 / Math.pow(aspect, 0.42))) : 56;
    if (camera.fov !== nextFov) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  return null;
};

export default ResponsiveCamera;
