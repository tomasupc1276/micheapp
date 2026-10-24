"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, User as UserIcon, Building2 } from "lucide-react";

export default function RegistroPage() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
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
      const res = await fetch("/api/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo crear la cuenta");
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
      <div className="mx-auto mb-8 flex size-20 items-center justify-center rounded-3xl border border-line bg-surface shadow-[0_0_40px_rgba(75,123,255,0.12)]">
        <Building2 className="size-10 text-primary" strokeWidth={2.2} />
      </div>

      <h1 className="text-center text-2xl font-bold">Crea tu cuenta</h1>
      <p className="mt-2 text-center text-sm text-muted">Registra tu negocio y empieza a vender</p>

      <form onSubmit={enviar} className="mt-10 space-y-5">
        <div>
          <label htmlFor="nombre" className="mb-2 block text-sm text-ink/90">
            Nombre completo
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              id="nombre"
              type="text"
              required
              placeholder="Ej. Eduardo Benítez"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="input"
            />
          </div>
        </div>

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
              required
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input pr-12"
            />
            <button
              type="button"
              onClick={() => setVerClave((v) => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
            >
              {verClave ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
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
          {cargando ? "Creando cuenta..." : "Registrarse"}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </main>
  );
}