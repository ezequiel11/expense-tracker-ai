'use client';

import { useCallback, useEffect, useRef } from 'react';
import ExportWorkspace from './ExportWorkspace';

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Shell around the native <dialog> element. `showModal()` gives us the focus trap, Esc handling,
 * inert background and focus restoration for free; the content is only mounted while open so
 * every opening starts from a clean state.
 */
export default function ExportDialog({ open, onClose }: ExportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const busyRef = useRef(false);

  const handleBusyChange = useCallback((busy: boolean) => {
    busyRef.current = busy;
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Lock page scroll while the modal is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="export-title"
      aria-describedby="export-description"
      // Esc: keep the dialog open while an export is running.
      onCancel={(event) => {
        if (busyRef.current) event.preventDefault();
      }}
      // Fires for Esc, form close and our own close() calls.
      onClose={onClose}
      // A press on the backdrop targets the <dialog> itself (the content fills it completely).
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busyRef.current) onClose();
      }}
      className="m-0 h-full max-h-none w-full max-w-none animate-slide-up overflow-hidden bg-white p-0 text-slate-900 shadow-2xl backdrop:animate-fade-in backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm sm:m-auto sm:h-[min(46rem,92vh)] sm:w-[64rem] sm:max-w-[calc(100vw_-_2rem)] sm:rounded-2xl"
    >
      {open && <ExportWorkspace onClose={onClose} onBusyChange={handleBusyChange} />}
    </dialog>
  );
}
