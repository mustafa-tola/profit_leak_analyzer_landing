import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function RouteRobots() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAppRoute = pathname === '/app' || pathname.startsWith('/app/');
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', isAppRoute ? 'noindex, nofollow' : 'index, follow');
  }, [pathname]);

  return null;
}
