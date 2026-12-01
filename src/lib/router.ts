import { useEffect, useState } from 'react';
import { LANDINGS } from '../data/landings';

export type AppRoute =
  | { name: 'home' }
  | { name: 'shop' }
  | { name: 'about' }
  | { name: 'contact' }
  | { name: 'category'; slug: string }
  | { name: 'product'; slug: string }
  | { name: 'order'; slug: string }
  | { name: 'return-policy' }
  | { name: 'landing'; path: string }
  | { name: 'notfound' };

/** Address-bar path. Homepage stays "/"; every other path drops trailing slashes. */
export function canonicalPath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function parseRoute(pathname: string): AppRoute {
  const path = canonicalPath(pathname);
  if (path === '/') return { name: 'home' };
  if (path === '/shop') return { name: 'shop' };
  if (path === '/about') return { name: 'about' };
  if (path === '/contact') return { name: 'contact' };
  if (path === '/return-policy') return { name: 'return-policy' };
  const landing = LANDINGS.find((page) => page.path === path);
  if (landing) return { name: 'landing', path: landing.path };
  const category = path.match(/^\/category\/([^/]+)$/);
  if (category) return { name: 'category', slug: decodeURIComponent(category[1]) };
  const product = path.match(/^\/products\/([^/]+)$/);
  if (product) return { name: 'product', slug: decodeURIComponent(product[1]) };
  const order = path.match(/^\/order\/([^/]+)$/);
  if (order) return { name: 'order', slug: decodeURIComponent(order[1]) };
  return { name: 'notfound' };
}

export function categoryPath(slug: string): string {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return clean === 'all' ? '/shop' : `/category/${clean}`;
}

export function productPath(slug: string): string {
  return `/products/${slug.replace(/^\/+|\/+$/g, '')}`;
}

/** Shareable one-toy COD order. Quantity is 1 at the catalog price. */
export function orderPath(slug: string): string {
  return `/order/${slug.replace(/^\/+|\/+$/g, '')}`;
}

export function useRoute() {
  const [pathname, setPathname] = useState(() => canonicalPath(window.location.pathname));

  useEffect(() => {
    const sync = () => {
      const raw = window.location.pathname;
      const next = canonicalPath(raw);
      if (next !== raw) {
        const search = window.location.search;
        const hash = window.location.hash;
        window.history.replaceState(window.history.state, '', `${next}${search}${hash}`);
      }
      setPathname(next);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const navigate = (to: string) => {
    const url = new URL(to, window.location.origin);
    const next = canonicalPath(url.pathname) + url.search;
    const current = canonicalPath(window.location.pathname) + window.location.search;
    if (next !== current) {
      window.history.pushState({}, '', next);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return { pathname, route: parseRoute(pathname), navigate };
}
