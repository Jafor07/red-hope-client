"use client";

import { useEffect } from "react";
import bn from "@/data/bn";

// A key ending with "…" matches any text that starts with it
const prefixes = Object.keys(bn).filter((k) => k.endsWith("…"));

function translate(value) {
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) return null;
  if (Object.hasOwn(bn, text)) return value.replace(value.trim(), () => bn[text]);
  const key = prefixes.find((k) => text.startsWith(k.slice(0, -1)));
  return key ? bn[key] : null;
}

function translatePage() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (parent.closest("script, style, textarea, [data-no-translate]")) continue;
    const result = translate(node.nodeValue);
    if (!result) continue;
    // Keep the English value of <option>, so forms still save the same data
    if (parent.tagName === "OPTION") parent.value = parent.value;
    node.nodeValue = result;
  }
  document.querySelectorAll("[placeholder]").forEach((el) => {
    const result = translate(el.placeholder);
    if (result) el.placeholder = result;
  });
}

export default function LanguageSwitcher() {
  useEffect(() => {
    let observer;
    // Wait a moment so React finishes loading the page first
    const timer = setTimeout(() => {
      let saved = "en";
      try {
        saved = localStorage.getItem("lang") || "en";
      } catch {}
      if (saved !== "bn") return;
      document.documentElement.lang = "bn";
      translatePage();
      // Translate again when the page changes (navigation, loaded data)
      observer = new MutationObserver(translatePage);
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    }, 300);
    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  return null;
}
