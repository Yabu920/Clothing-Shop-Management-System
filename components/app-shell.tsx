// components/app-shell.tsx
"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { Navigation } from "@/components/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
    const { status } = useSession(); // status: "loading" | "authenticated" | "unauthenticated"

    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            {status === "authenticated" && <Navigation />}
            {children}
            <Toaster />
        </ThemeProvider>
    );
}
