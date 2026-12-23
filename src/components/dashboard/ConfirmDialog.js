"use client";

import { useEffect, useRef } from "react";
import { FiAlertTriangle, FiX } from "react-icons/fi";

/**
 * Accessible confirmation dialog used before destructive actions such as
 * deleting a donation request. Escape, the overlay and the close button
 * cancel it; the page behind it is locked from scrolling while open.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelButtonRef = useRef(null);
  const stateRef = useRef({ onCancel, busy });

  useEffect(() => {
    stateRef.current = { onCancel, busy };
  }, [onCancel, busy]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape" && !stateRef.current.busy) {
        stateRef.current.onCancel?.();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      cancelButtonRef.current?.focus();
    }, 40);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => {
          if (!busy) onCancel?.();
        }}
        className="absolute inset-0 cursor-default bg-secondary/60"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="relative w-full max-w-md rounded-box border border-base-300 bg-base-100 p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              tone === "danger"
                ? "bg-error/10 text-error"
                : "bg-primary/10 text-primary"
            }`}
          >
            <FiAlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="confirm-dialog-title"
              className="font-display text-lg font-bold text-secondary"
            >
              {title}
            </h2>
            <div
              id="confirm-dialog-description"
              className="mt-1.5 text-sm leading-6 text-base-content/65"
            >
              {description}
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close dialog"
            className="btn btn-ghost btn-xs btn-square -mr-1 -mt-1"
          >
            <FiX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="btn btn-ghost btn-sm"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`btn btn-sm gap-2 ${
              tone === "danger" ? "btn-error" : "btn-primary"
            }`}
          >
            {busy && (
              <span
                className="loading loading-spinner loading-xs"
                aria-hidden="true"
              />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
