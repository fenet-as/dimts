import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiClient } from '../api/client';

const INITIAL_INTAKE = {
  services: [],
  regionId: '',
  areaId: '',
  categoryId: null,
  description: '',
  images: [], // array of { id, name, dataUrl } stored in memory only with EXIF stripped
  contactMethod: '',
  contactValue: '',
  pin: '',
  caseCode: '',
  survivorToken: null,
  matches: [],
  needsCoordinator: false,
  selectedOrgs: [], // array of { organization, service }
  createdReferralsSummary: [],
  coordinatorRequested: false,
};

const INACTIVITY_MS = 15 * 60 * 1000; // 15 minutes per NFR-SEC-04 / SDD 8

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [intake, setIntake] = useState(INITIAL_INTAKE);
  const [quickExitTooltipSeen, setQuickExitTooltipSeen] = useState(false);
  const [staffUser, setStaffUser] = useState(null);
  const [theme, setTheme] = useState('light');
  const [demoMode, setDemoMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('demo') === '1';
  });
  const inactivityTimer = useRef(null);

  const toggleDemoMode = useCallback(() => {
    setDemoMode((prev) => !prev);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const resetSurvivorState = useCallback(() => {
    setIntake(INITIAL_INTAKE);
    apiClient.clearSurvivorSession();
  }, []);

  const triggerQuickExit = useCallback(() => {
    resetSurvivorState();
    setStaffUser(null);
    // Replace history entry so Back button cannot return to the app (SUR-11 / P09)
    window.location.replace('https://www.google.com');
  }, [resetSurvivorState]);

  // 15-minute inactivity timeout clears sensitive survivor session in memory
  useEffect(() => {
    if (!intake.survivorToken) return undefined;

    const bump = () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      inactivityTimer.current = setTimeout(() => {
        resetSurvivorState();
      }, INACTIVITY_MS);
    };

    bump();
    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, bump, { passive: true }));

    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      events.forEach((ev) => window.removeEventListener(ev, bump));
    };
  }, [intake.survivorToken, resetSurvivorState]);

  // Press Escape twice within 1.5s to Quick Exit anywhere
  useEffect(() => {
    let lastEsc = 0;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        const now = Date.now();
        if (now - lastEsc < 1500) {
          e.preventDefault();
          triggerQuickExit();
        } else {
          lastEsc = now;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerQuickExit]);

  const updateIntake = useCallback((patch) => {
    setIntake((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        intake,
        updateIntake,
        resetSurvivorState,
        triggerQuickExit,
        quickExitTooltipSeen,
        setQuickExitTooltipSeen,
        staffUser,
        setStaffUser,
        theme,
        toggleTheme,
        demoMode,
        toggleDemoMode,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
