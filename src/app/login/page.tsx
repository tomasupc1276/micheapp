"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Building2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo iniciar sesión");
        return;
      }
      router.replace(data.redirect);
      router.refresh();
    } catch {
      setError("No hay conexión con el servidor");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      {/* Ícono superior igual a la imagen */}
      <div className="mx-auto mb-8 flex size-20 items-center justify-center rounded-3xl border border-line bg-surface shadow-[0_0_40px_rgba(75,123,255,0.12)]">
        <Building2 className="size-10 text-primary" strokeWidth={2.2} />
      </div>

      <h1 className="text-center text-2xl font-bold">¡Bienvenido de nuevo!</h1>
      <p className="mt-2 text-center text-sm text-muted">Inicia sesión para continuar</p>

      <form onSubmit={enviar} className="mt-10 space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm text-ink/90">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder="ejemplo@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm text-ink/90">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              id="password"
              type={verClave ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input pr-12"
            />
            <button
              type="button"
              onClick={() => setVerClave((v) => !v)}
              aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
            >
              {verClave ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </div>

        {/* Enlace de olvidé contraseña (decorativo por ahora) */}
        <div className="flex justify-end">
          <Link href="#" className="text-xs font-semibold text-primary hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={cargando}
          className="w-full rounded-2xl bg-primary py-4 text-base font-semibold text-white shadow-[0_8px_30px_rgba(75,123,255,0.35)] transition active:scale-[0.99] disabled:opacity-60"
        >
          {cargando ? "Ingresando..." : "Iniciar sesión"}
        </button>
      </form>

      {/* Botón de Registro */}
      <div className="mt-8 text-center">
        <p className="text-sm text-muted">
          ¿No tienes cuenta?{" "}
          <Link href="/registro" className="font-semibold text-primary hover:underline">
            Regístrate
          </Link>
        </p>
      </div>

      <p className="mt-auto pt-10 flex items-start justify-center gap-2 text-center text-xs text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
        Tus datos están protegidos con encriptación de extremo a extremo.
      </p>
    </main>
  );
}