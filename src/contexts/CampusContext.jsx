import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getUniversity, universities } from '../data/universities';

const STORAGE_KEY = 'barterbite:university';
const CampusContext = createContext(null);

const readStoredUniversity = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return getUniversity(stored) ? stored : '';
  } catch {
    return '';
  }
};

export const CampusProvider = ({ children }) => {
  const [universityId, setUniversityIdState] = useState(readStoredUniversity);

  const setUniversityId = useCallback((id) => {
    setUniversityIdState(id);
    try {
      if (id) window.localStorage.setItem(STORAGE_KEY, id);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Private browsing can block storage; the in-memory value still works.
    }
  }, []);

  // Keep the selection valid if a stale id is stored.
  useEffect(() => {
    if (universityId && !getUniversity(universityId)) setUniversityId('');
  }, [universityId, setUniversityId]);

  const university = getUniversity(universityId) ?? null;

  const value = useMemo(
    () => ({ universityId, university, universities, setUniversityId }),
    [universityId, university, setUniversityId]
  );

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
};

export const useCampus = () => {
  const context = useContext(CampusContext);
  if (!context) throw new Error('useCampus must be used within CampusProvider');
  return context;
};
