// // app/layout.tsx
// import type React from "react"
// import type { Metadata } from "next"
// import { Inter } from "next/font/google"
// import "./globals.css"
// import { ThemeProvider } from "@/components/theme-provider"
// import { Toaster } from "@/components/ui/toaster"
// import { getServerSession } from "next-auth"
// import { authOptions } from "@/lib/auth"
// import { Navigation } from "@/components/navigation"

// const inter = Inter({ subsets: ["latin"] })

// export const metadata: Metadata = {
//   title: "Clothing Shop Management System",
//   description: "Complete stock and finance management for clothing retail",
//   generator: 'v0.app'
// }

// export default async function RootLayout({
//   children,
// }: {
//   children: React.ReactNode
// }) {
//   const session = await getServerSession(authOptions)

//   return (
//     <html lang="en">
//       <body className={inter.className}>
//         <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
//           {session && <Navigation />}
//           {children}
//           <Toaster />
//         </ThemeProvider>
//       </body>
//     </html>
//   )
// }



// app/layout.tsx
import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { AppShell } from "@/components/app-shell";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Clothing Shop Management System",
  description: "Complete stock and finance management for clothing retail",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
