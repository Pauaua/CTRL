import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        identifier: { label: "Email o Username" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const { identifier, password } = credentials as {
          identifier: string;
          password: string;
        };

        if (!identifier || !password) return null;

        const user = await prisma.usuario.findFirst({
          where: {
            OR: [{ email: identifier }, { username: identifier }],
            estado: "ACTIVO",
          },
          include: { cargo: true },
        });

        if (!user) return null;

        const passwordOk = await bcrypt.compare(password, user.password);
        if (!passwordOk) return null;

        return {
          id: String(user.id),
          name: `${user.nombre} ${user.apellido}`,
          email: user.email,
          username: user.username,
          role: user.rol,
          fotoPerfil: user.fotoPerfil ?? null,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.username = (user as any).username;
        token.fotoPerfil = (user as any).fotoPerfil;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as string;
      session.user.username = token.username as string;
      session.user.fotoPerfil = token.fotoPerfil as string | null;
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt" },
});
