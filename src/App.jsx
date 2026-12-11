import { useState, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PortfolioProvider } from './context/PortfolioContext';
import SceneRoot from './components/canvas/SceneRoot';
import ResponsiveCamera from './components/canvas/ResponsiveCamera';
import NavigationHUD from './components/ui/NavigationHUD';
import DetailOverlay from './components/ui/DetailOverlay';
import DossierModal from './components/ui/DossierModal';
import PaperTransition from './components/ui/PaperTransition';
import Preloader from './components/ui/Preloader';
import './styles/app.scss';

export default function App() {
  const [sceneReady, setSceneReady] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const handleReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  return (
    <PortfolioProvider>
      <div className="app-shell">
        <div className="canvas-stage">
          <Canvas
            camera={{ position: [0, 0.22, 18.5], fov: 56, near: 0.1, far: 140 }}
            dpr={[1, 2]}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <color attach="background" args={['#f6f3eb']} />
            <fog attach="fog" args={['#f6f3eb', 16, 56]} />
            <ResponsiveCamera />
            <Suspense fallback={null}>
              <SceneRoot onReady={handleReady} />
            </Suspense>
          </Canvas>
        </div>

        {loaded && (
          <>
            <NavigationHUD />
            <DetailOverlay />
            <DossierModal />
            <PaperTransition />
          </>
        )}

        <Preloader ready={sceneReady} onComplete={() => setLoaded(true)} />
      </div>
    </PortfolioProvider>
  );
}
