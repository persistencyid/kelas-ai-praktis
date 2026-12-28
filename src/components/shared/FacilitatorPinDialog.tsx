"use client";

import { useEffect, useRef, useState } from "react";
import { KeyRound, Lock, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { verifyFacilitatorPin } from "@/data/classConfig";

interface FacilitatorPinDialogProps {
  open: boolean;
  facilitatorMode: boolean;
  onClose: () => void;
  onUnlock: () => void;
  onLock: () => void;
}

export function FacilitatorPinDialog({
  open,
  facilitatorMode,
  onClose,
  onUnlock,
  onLock,
}: FacilitatorPinDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    setPin("");
    setError("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setChecking(true);
    try {
      const valid = await verifyFacilitatorPin(pin);
      if (valid) {
        onUnlock();
        handleClose();
      } else {
        setError("PIN tidak cocok. Silakan periksa kembali PIN mentor Anda.");
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="facilitator-pin-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          handleClose();
        }
      }}
      className="m-auto w-[min(92vw,420px)] rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl"
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {facilitatorMode ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <Lock className="h-5 w-5" />
              )}
            </div>
            <div>
              <h1
                id="facilitator-pin-title"
                className="text-base font-bold tracking-tight"
              >
                {facilitatorMode
                  ? "Mode Mentor Sedang Aktif"
                  : "Akses Mode Mentor / Narasumber"}
              </h1>
              <p className="text-xs text-muted-foreground">
                Membuka naskah demo, catatan pengajar, dan kunci latihan Sesi 2 dan 3.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup dialog"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {facilitatorMode ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-900 dark:text-emerald-200">
              Seluruh panduan mentor, kunci temuan latihan, dan berkas unduhan
              khusus narasumber kini terbuka di sesi browser ini.
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClose}>
                Tutup
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  onLock();
                  handleClose();
                }}
              >
                Kunci Kembali Mode Mentor
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="facilitator-pin-input"
                className="text-xs font-semibold text-foreground"
              >
                Masukkan PIN Mentor
              </label>
              <Input
                ref={inputRef}
                id="facilitator-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Masukkan PIN..."
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError("");
                }}
              />
              {error && (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={handleClose}>
                Batal
              </Button>
              <Button type="submit" disabled={checking || !pin.trim()} className="gap-1.5">
                <KeyRound className="h-3.5 w-3.5" />
                {checking ? "Memeriksa..." : "Buka Mode Mentor"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
