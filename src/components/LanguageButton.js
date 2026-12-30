"use client";

import { useEffect, useState } from "react";

export default function LanguageButton({ className = "" }) {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setLang(localStorage.getItem("lang") || "en");
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  function choose(next) {
    if (next === lang) return;
    try {
      localStorage.setItem("lang", next);
    } catch {}
    window.location.reload();
  }

  return (
    <div role="group" aria-label="Language" data-no-translate className={`join ${className}`}>
      {["bn", "en"].map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => choose(code)}
          aria-pressed={lang === code}
          className={`btn btn-xs join-item ${lang === code ? "btn-primary" : "btn-outline"}`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
