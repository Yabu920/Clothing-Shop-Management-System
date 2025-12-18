//middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const isAuth = !!token;
        const isAuthPage = req.nextUrl.pathname.startsWith("/auth");
        const isAdminPage = req.nextUrl.pathname.startsWith("/admin");

        if (isAuthPage) {
            if (isAuth) {
                if (token?.role === "ADMIN") {
                    return NextResponse.redirect(new URL("/admin", req.url));
                }
                return NextResponse.redirect(new URL("/", req.url));
            }
            return null;
        }

        if (isAdminPage) {
            if (token?.role !== "ADMIN") {
                return NextResponse.redirect(new URL("/", req.url));
            }
        }
    },
    {
        callbacks: {
            authorized: ({ req, token }) => {
                if (req.nextUrl.pathname.startsWith("/auth")) return true;
                return !!token;
            },
        },
    }
);

export const config = {
    matcher: ["/admin/:path*", "/auth/signin"],
};
