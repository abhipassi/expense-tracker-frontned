import { NextResponse } from 'next/server';

const COOKIE_NAME = process.env.AUTH_COOKIE_NAME || 'expense_tracker_session';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/admin',
  '/transactions',
  '/accounts',
  '/budgets',
  '/recurring',
  '/analytics',
  '/categories',
  '/settings',
];

// This only checks whether a session cookie is present, to redirect obvious
// cases early (nicer UX, fewer flashes of protected UI). It does NOT verify
// the JWT — the frontend has no business holding that secret. Real
// enforcement of auth and admin-only access always happens on the backend.
export function proxy(request) {
  const hasSession = request.cookies.has(COOKIE_NAME);
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthPage = ['/login', '/register'].includes(pathname);

  if (isProtected && !hasSession) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && hasSession) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/transactions/:path*',
    '/accounts/:path*',
    '/budgets/:path*',
    '/recurring/:path*',
    '/analytics/:path*',
    '/categories/:path*',
    '/settings/:path*',
    '/login',
    '/register',
  ],
};
