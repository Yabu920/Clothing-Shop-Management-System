// // /lib/auth.ts
// import type { NextAuthOptions } from "next-auth"
// import CredentialsProvider from "next-auth/providers/credentials"
// import bcrypt from "bcryptjs"
// import { prisma } from "./prisma"
// import type { Role } from "@prisma/client"
// import { SERVER_BOOT_ID } from "./server-boot"

// export const authOptions: NextAuthOptions = {
//   secret: process.env.NEXTAUTH_SECRET,
//   providers: [
//     CredentialsProvider({
//       name: "credentials",
//       credentials: {
//         email: { label: "Email", type: "email" },
//         password: { label: "Password", type: "password" },
//       },
//       async authorize(credentials) {
//         if (!credentials?.email || !credentials?.password) {
//           return null
//         }

//         const user = await prisma.user.findFirst({
//           where: {
//             email: credentials.email,
//             status: "ACTIVE",
//           },
//         });

//         if (!user) {
//           return null
//         }

//         const isPasswordValid = await bcrypt.compare(credentials.password, user.password)

//         if (!isPasswordValid) {
//           return null
//         }

//         return {
//           id: user.id,
//           email: user.email,
//           name: user.name,
//           role: user.role,
//         }
//       },
//     }),
//   ],
//   session: {
//     strategy: "jwt",
//     maxAge: 10 * 60,
//   },
//   callbacks: {
//     async jwt({ token, user }) {
//       // Stamp the server boot id on every token evaluation
//       token.bootId = SERVER_BOOT_ID;

//       if (user) {
//         token.role = user.role;
//       }
//       return token;
//     },

//     async session({ session, token }) {
//       // If token is from an older server instance, invalidate session
//       if (token.bootId !== SERVER_BOOT_ID) return null;

//       if (session.user) {
//         session.user.id = token.sub!;
//         session.user.role = token.role as Role;
//       }
//       return session;
//     },
//   },


//   pages: {
//     signIn: "/auth/signin",
//   },
// }


import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { Role } from "@prisma/client";
import { SERVER_BOOT_ID } from "@/lib/server-boot";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findFirst({
          where: {
            email: credentials.email,
            status: "ACTIVE"
          },
        });

        if (!user) return null;

        const ok = await bcrypt.compare(credentials.password, user.password);
        if (!ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      // stamp boot id every time token is created/checked
      (token as any).bootId = SERVER_BOOT_ID;

      if (user) {
        (token as any).role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      // keep types happy: always return session
      // attach role/id only if the token matches current boot
      if ((token as any).bootId === SERVER_BOOT_ID) {
        if (session.user) {
          (session.user as any).id = token.sub!;
          (session.user as any).role = (token as any).role as Role;
        }
      } else {
        // token is "old" -> treat as logged out
        (session as any).user = undefined;
      }
      return session;
    },
  },
  pages: { signIn: "/auth/signin" },
};
