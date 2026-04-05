import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });
  const { pathname } = request.nextUrl;

  // If user is on landing page and is authenticated, redirect to dashboard
  if (pathname === '/landing' && token) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // If user is accessing root and is not authenticated, redirect to landing
  if (pathname === '/' && !token) {
    return NextResponse.redirect(new URL('/landing', request.url));
  }

  // For protected routes, redirect unauthenticated users to landing
  const protectedPaths = ['/profile', '/pinned', '/category'];
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));
  
  if (isProtectedPath && !token) {
    return NextResponse.redirect(new URL('/landing', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
