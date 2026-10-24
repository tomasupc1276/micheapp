import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, verificarSesion, inicioPorRol } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_SESION)?.value;
  const sesion = await verificarSesion(token);

  if (pathname === "/login" || pathname === "/registro") {
    if (sesion) return NextResponse.redirect(new URL(inicioPorRol(sesion.rol), req.url));
    return NextResponse.next();
  }

  if (!sesion) {
    const url = new URL("/login", req.url);
    if (pathname !== "/") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin") && sesion.rol !== "admin") {
    return NextResponse.redirect(new URL(inicioPorRol(sesion.rol), req.url));
  }
  if (pathname.startsWith("/mesero") && sesion.rol !== "mesero" && sesion.rol !== "admin") {
    return NextResponse.redirect(new URL(inicioPorRol(sesion.rol), req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/mesero/:path*", "/login"],
};