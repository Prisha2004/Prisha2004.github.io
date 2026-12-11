import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { soundEngine } from '../utils/soundEngine';
import { ROOM_META } from '../data/portfolioData';

const PortfolioContext = createContext(null);

export const usePortfolio = () => {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
};

export const PortfolioProvider = ({ children }) => {
  const [hasEntered, setHasEntered] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null); // null = corridor
  const [transitionPhase, setTransitionPhase] = useState('idle'); // 'idle' | 'closing' | 'opening'
  const [overlayContent, setOverlayContent] = useState(null);
  const [showDossier, setShowDossier] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // Audio state
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolumeState] = useState(0.45);

  // Discovery / Explorer progress
  const [discovered, setDiscovered] = useState(['corridor']);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((title, subtitle) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ title, subtitle });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const markDiscovered = useCallback(
    (roomKey, label) => {
      setDiscovered((prev) => {
        if (prev.includes(roomKey)) return prev;
        soundEngine.playChime();
        showToast('Section Explored', label);
        return [...prev, roomKey];
      });
    },
    [showToast]
  );

  const enterLab = useCallback(() => {
    soundEngine.playPaperClick();
    setHasEntered(true);
    showToast('Welcome to the Lab', 'Scroll to explore the corridor or open the Map');
  }, [showToast]);

  const navigateToRoom = useCallback(
    (roomId) => {
      if (transitionPhase !== 'idle') return;
      if (roomId === currentRoom) {
        setShowMap(false);
        return;
      }

      soundEngine.playPaperClick();
      setOverlayContent(null);
      setShowMap(false);
      setShowDossier(false);
      setTransitionPhase('closing');

      setTimeout(() => {
        if (!hasEntered && roomId !== null) {
          setHasEntered(true);
        }
        setCurrentRoom(roomId);
        if (roomId) {
          const meta = ROOM_META[roomId];
          if (meta) markDiscovered(roomId, meta.label);
        }
        setTransitionPhase('opening');
        setTimeout(() => {
          setTransitionPhase('idle');
        }, 520);
      }, 420);
    },
    [currentRoom, hasEntered, markDiscovered, transitionPhase]
  );

  // Sync browser document title
  useEffect(() => {
    const key = currentRoom || 'corridor';
    const meta = ROOM_META[key];
    if (meta) {
      document.title = meta.title;
    }
  }, [currentRoom]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const updateVolume = useCallback((v) => {
    setVolumeState(v);
    soundEngine.setVolume(v);
  }, []);

  const openOverlay = useCallback((data) => {
    soundEngine.playPaperClick();
    setOverlayContent(data);
  }, []);

  const closeOverlay = useCallback(() => {
    soundEngine.playPaperClick();
    setOverlayContent(null);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        hasEntered,
        enterLab,
        currentRoom,
        navigateToRoom,
        transitionPhase,
        overlayContent,
        openOverlay,
        closeOverlay,
        showDossier,
        setShowDossier,
        showMap,
        setShowMap,
        isMuted,
        toggleMute,
        volume,
        updateVolume,
        discovered,
        toast,
        showToast,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};
