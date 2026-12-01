import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/convexAuth";

const signInPages = ["/signin"];
const protectedPages = ["/", "/server"];

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const { pathname, searchParams } = request.nextUrl;
  // GitHub returns to /signin?code=...; let the page finish that sign-in.
  if (
    signInPages.includes(pathname) &&
    !searchParams.has("code") &&
    (await isAuthenticated())
  ) {
    return nextjsProxyRedirect(request, "/");
  }
  if (protectedPages.includes(pathname) && !(await isAuthenticated())) {
    return nextjsProxyRedirect(request, "/signin");
  }
});

export const config = {
  // Run on all routes except static assets and the `/auth` route handlers,
  // which set their own cookies.
  matcher: ["/((?!auth(?:/|$)|.*\\..*|_next).*)", "/"],
};
