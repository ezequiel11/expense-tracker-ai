'use client';

import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// The dialog (and everything it imports) is only fetched the first time it is needed.
const loadDialog = () => import('./components/ExportDialog');
const ExportDialog = lazy(loadDialog);

interface ExportContextValue {
  isOpen: boolean;
  openExport: () => void;
  closeExport: () => void;
  /** Warms the dialog chunk, e.g. on hover/focus of the trigger button. */
  preloadExport: () => void;
}

const ExportContext = createContext<ExportContextValue | null>(null);

export function ExportProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const openExport = useCallback(() => {
    setHasOpened(true);
    setIsOpen(true);
  }, []);
  const closeExport = useCallback(() => setIsOpen(false), []);
  const preloadExport = useCallback(() => {
    void loadDialog();
  }, []);

  const value = useMemo(
    () => ({ isOpen, openExport, closeExport, preloadExport }),
    [isOpen, openExport, closeExport, preloadExport],
  );

  return (
    <ExportContext.Provider value={value}>
      {children}
      {hasOpened && (
        <Suspense fallback={null}>
          <ExportDialog open={isOpen} onClose={closeExport} />
        </Suspense>
      )}
    </ExportContext.Provider>
  );
}

export function useExport(): ExportContextValue {
  const ctx = useContext(ExportContext);
  if (!ctx) throw new Error('useExport must be used within ExportProvider');
  return ctx;
}
