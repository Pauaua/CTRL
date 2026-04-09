import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const isLoggedIn = !!session;
  const role = session?.user?.role;
  const path = nextUrl.pathname;

  const publicPaths = ["/", "/login", "/registro"];
  if (publicPaths.some((p) => path === p)) {
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  const adminOnlyPrefixes = ["/usuarios", "/asignaciones"];
  if (adminOnlyPrefixes.some((p) => path.startsWith(p)) && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/acceso-denegado", nextUrl));
  }

  const adminActions = /^\/(cargos|proyectos|tareas)\/(nuevo|[0-9]+\/eliminar)/.test(path);
  if (adminActions && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/acceso-denegado", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon|.*\\.png$).*)"],
};
