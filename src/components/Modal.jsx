import { useEffect } from "react";

export default function Modal({ onClose, wide, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={wide ? "wide" : undefined} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
}