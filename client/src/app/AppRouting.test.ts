import { describe, it, expect } from 'vitest';
import { appRouteChildren } from './routes';
import { en } from '@shared/i18n/locales/en';
import { ta } from '@shared/i18n/locales/ta';

describe('Application Routing & Kids Mode Integration', () => {
  it('registers the /kids route in app route children', () => {
    const kidsRoute = appRouteChildren.find((r) => r.path === 'kids');
    expect(kidsRoute).toBeDefined();
    expect(kidsRoute?.element).toBeDefined();
  });

  it('registers the catch-all wildcard * 404 route in app route children', () => {
    const notFoundRoute = appRouteChildren.find((r) => r.path === '*');
    expect(notFoundRoute).toBeDefined();
    expect(notFoundRoute?.element).toBeDefined();
  });

  it('registers all primary application routes', () => {
    const registeredPaths = appRouteChildren.map((r) => ('index' in r && r.index ? '/' : r.path));

    expect(registeredPaths).toContain('/');
    expect(registeredPaths).toContain('vision');
    expect(registeredPaths).toContain('tutorial');
    expect(registeredPaths).toContain('kids');
    expect(registeredPaths).toContain('speed-test');
    expect(registeredPaths).toContain('dashboard');
    expect(registeredPaths).toContain('*');
  });

  it('has valid localized labels for Kids mode and error pages in both English and Tamil', () => {
    expect(en.nav.kids).toBe('Kids Learning');
    expect(ta.nav.kids).toBe('குழந்தைகள் கற்றல்');

    expect(en.footer.kids).toBe('Kids Learning');
    expect(ta.footer.kids).toBe('குழந்தைகள் கற்றல்');

    expect(en.notFound.title).toContain('404');
    expect(ta.notFound.title).toContain('404');

    expect(en.errorPage.title).toBeDefined();
    expect(ta.errorPage.title).toBeDefined();
  });
});
