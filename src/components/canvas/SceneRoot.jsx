import { useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import LabCorridor from './LabCorridor';
import AboutRoom from './rooms/AboutRoom';
import GalleryRoom from './rooms/GalleryRoom';
import StudioRoom from './rooms/StudioRoom';
import ContactRoom from './rooms/ContactRoom';

const SceneRoot = ({ onReady }) => {
  const { currentRoom } = usePortfolio();

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  return (
    <>
      {currentRoom === null && <LabCorridor />}
      {currentRoom === 'about' && <AboutRoom />}
      {currentRoom === 'gallery' && <GalleryRoom />}
      {currentRoom === 'studio' && <StudioRoom />}
      {currentRoom === 'contact' && <ContactRoom />}
    </>
  );
};

export default SceneRoot;
