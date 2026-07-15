export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/tasks/:path*",
    "/departments/:path*",
    "/teams/:path*",
    "/analytics/:path*",
    "/admin/:path*",
    "/notifications/:path*",
  ],
};
