"use client";

import { useEffect, useState } from "react";
import { Beer } from "lucide-react"; // Usamos el ícono de cerveza/michelada de lucide

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // 1. A los 1.5 segundos, empezamos a desvanecerlo
    const timer1 = setTimeout(() => {
      setFadeOut(true);
    }, 1500);

    // 2. A los 2 segundos (cuando ya terminó la animación), lo quitamos del DOM
    const timer2 = setTimeout(() => {
      setVisible(false);
    }, 2000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-bg transition-opacity duration-500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Animación del logo: rebota suavemente */}
      <div className="animate-bounce mb-6 flex size-24 items-center justify-center rounded-3xl bg-primary-soft text-primary shadow-[0_0_40px_rgba(75,123,255,0.4)]">
        <Beer className="size-12" />
      </div>
      
      {/* Nombre de la App */}
      <h1 className="text-2xl font-bold tracking-widest text-ink mb-8">
        MICHEAPP
      </h1>

      {/* Spinner de carga (usando el color primary) */}
      <div className="flex gap-2">
        <div className="size-3 animate-pulse rounded-full bg-primary" style={{ animationDelay: '0ms' }} />
        <div className="size-3 animate-pulse rounded-full bg-primary" style={{ animationDelay: '150ms' }} />
        <div className="size-3 animate-pulse rounded-full bg-primary" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}