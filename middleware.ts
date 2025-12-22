// import { withAuth } from "next-auth/middleware";
// import { NextResponse } from "next/server";
// import { SERVER_BOOT_ID } from "@/lib/server-boot";

// export default withAuth(
//     function middleware(req) {
//         const token = req.nextauth.token as any;

//         const isAuthPage = req.nextUrl.pathname.startsWith("/auth");
//         const isAdminPage = req.nextUrl.pathname.startsWith("/admin");

//         const isTokenValid = !!token && token.bootId === SERVER_BOOT_ID;
//         const isAuth = isTokenValid;

//         if (isAuthPage) {
//             if (isAuth) {
//                 if (token?.role === "ADMIN") {
//                     return NextResponse.redirect(new URL("/admin", req.url));
//                 }
//                 return NextResponse.redirect(new URL("/", req.url));
//             }
//             return null;
//         }

//         if (isAdminPage) {
//             if (!isAuth || token?.role !== "ADMIN") {
//                 return NextResponse.redirect(new URL("/auth/signin", req.url));
//             }
//         }
//     },
//     {
//         callbacks: {
//             authorized: ({ req, token }) => {
//                 if (req.nextUrl.pathname.startsWith("/auth")) return true;
//                 const t = token as any;
//                 return !!t && t.bootId === SERVER_BOOT_ID;
//             },
//         },
//     }
// );

// // export const config = {
// //     matcher: ["/admin/:path*", "/auth/:path*", "/"],
// // };
// export const config = {
//     matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
// };



// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token as any;
        const pathname = req.nextUrl.pathname;

        const isAuthPage = pathname.startsWith("/auth");

        const isAdminRoute = pathname.startsWith("/admin");
        const isCashierRoute = pathname.startsWith("/cashier");
        const isAccountantRoute = pathname.startsWith("/accountant");

        // If user goes to /auth while already logged in, redirect them based on role
        if (isAuthPage && token) {
            if (token.role === "ADMIN") return NextResponse.redirect(new URL("/admin", req.url));
            if (token.role === "CASHIER") return NextResponse.redirect(new URL("/cashier", req.url));
            if (token.role === "ACCOUNTANT") return NextResponse.redirect(new URL("/accountant", req.url));
            return NextResponse.redirect(new URL("/", req.url));
        }

        // Role-based route protection
        if (isAdminRoute && token?.role !== "ADMIN") {
            return NextResponse.redirect(new URL("/", req.url));
        }

        if (isCashierRoute && token?.role !== "CASHIER") {
            return NextResponse.redirect(new URL("/", req.url));
        }

        if (isAccountantRoute && token?.role !== "ACCOUNTANT") {
            return NextResponse.redirect(new URL("/", req.url));
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ req, token }) => {
                const pathname = req.nextUrl.pathname;

                // Always allow auth pages
                if (pathname.startsWith("/auth")) return true;

                // Everything else requires login
                return !!token;
            },
        },
    }
);

// IMPORTANT: do not run middleware on /api or next static files
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
