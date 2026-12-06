import { useEffect } from "react";
import { TERMS } from "../terms.js";

export default function TermsModal({ onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const list = (items) => (
    <ul>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );

  return (
    <div className="tm-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tm" role="dialog" aria-modal="true" aria-labelledby="tm-title">
        <div className="tm-head">
          <div>
            <h3 id="tm-title">{TERMS.title}</h3>
            <small>Last Updated: {TERMS.updated}</small>
          </div>
          <button type="button" className="tm-x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="tm-body">
          {TERMS.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {TERMS.sections.map((s) => (
            <section key={s.title}>
              <h4>{s.title}</h4>
              {s.intro && s.intro.map((p) => <p key={p}>{p}</p>)}
              {s.items && list(s.items)}
              {s.subs &&
                s.subs.map((b) => (
                  <div key={b.title}>
                    <h5>{b.title}</h5>
                    {b.intro && b.intro.map((p) => <p key={p}>{p}</p>)}
                    {b.items && list(b.items)}
                  </div>
                ))}
            </section>
          ))}
          <p className="tm-close-line">{TERMS.closing}</p>
        </div>

        <div className="tm-foot">
          <button type="button" className="btn y" onClick={onClose} autoFocus>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}