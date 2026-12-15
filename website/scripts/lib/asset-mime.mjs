export function assetMimeMatches(path, contentType) {
  const mime = contentType.split(';', 1)[0].trim().toLowerCase();
  if (path.endsWith('.css')) return mime === 'text/css';
  return path.endsWith('.js') && ['application/javascript', 'text/javascript'].includes(mime);
}
