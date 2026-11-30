export function encodeFreightCsv(csv: string): Uint8Array {
  return new TextEncoder().encode(csv);
}

export function downloadFreightFile(fileName: string, csv: string): void {
  const blob = new Blob([encodeFreightCsv(csv) as BlobPart], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
