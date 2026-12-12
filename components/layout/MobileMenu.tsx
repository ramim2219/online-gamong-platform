
"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import Logo from "@/components/shared/Logo";
import { SidebarContent } from "@/components/layout/Sidebar";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileMenu({
  isOpen,
  onClose,
}: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    const mediaQuery =
      window.matchMedia("(min-width: 1024px)");

    function handleResize() {
      if (mediaQuery.matches) {
        onClose();
      }
    }

    handleResize();

    mediaQuery.addEventListener(
      "change",
      handleResize
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Mobile navigation menu"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-none bg-transparent p-0 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >

      <div className="flex h-full w-[min(320px,90vw)] min-w-0 flex-col border-r border-border bg-surface shadow-2xl safe-area-left safe-area-bottom">

        <div className="safe-area-top">

          <div className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-3 sm:px-4">

            <div className="min-w-0">
              <Logo />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="touch-target flex shrink-0 items-center justify-center rounded-lg text-muted hover:bg-card hover:text-foreground"
            >
              <X size={22} aria-hidden="true" />
            </button>

          </div>

        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <SidebarContent onNavigate={onClose} />
        </div>

      </div>

    </dialog>
  );
}
