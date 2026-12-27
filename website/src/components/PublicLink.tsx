import { Link as RouterLink, type LinkProps } from 'react-router-dom';

// Leave the localized router for unprefixed destinations.
export function Link({to, ...props}: LinkProps) {
  if (typeof to === 'string' && /^\/(demo|app)(?:[/?#]|$)/.test(to))
    return <a href={to} {...props} />;
  return <RouterLink to={to} {...props} />;
}
