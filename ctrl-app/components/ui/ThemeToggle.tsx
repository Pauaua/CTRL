"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const stored = localStorage.getItem("ctrl-theme") as "dark" | "light" | null;
    const initial = stored ?? "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("ctrl-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

  return (
    <button
      onClick={toggle}
      title={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      style={{
        background: "none",
        border: "1px solid var(--color-borde-claro)",
        borderRadius: "6px",
        padding: "0.35rem 0.6rem",
        cursor: "pointer",
        color: "var(--color-texto-secundario)",
        fontSize: "1rem",
        lineHeight: 1,
        transition: "border-color 0.2s, color 0.2s",
      }}
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
