"use client";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import css from "./Modal.module.css";
interface ModalProps {
  children: ReactNode;
  onClose: () => void;
}
export default function Modal({ children, onClose }: ModalProps) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (event.currentTarget === event.target) onClose();
  }
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      className={css.backdrop}
      role="dialog"
      aria-label="Note"
      aria-modal="true"
      onClick={handleClick}
    >
      <div className={css.modal}>{children}</div>
    </div>,
    document.body,
  );
}
