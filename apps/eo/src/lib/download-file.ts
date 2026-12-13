import { apiClient } from './api-client';

/**
 * Mengunduh file biner (Excel / CSV) dari endpoint API dengan autentikasi bearer token.
 */
export async function downloadApiFile(
  endpoint: string,
  defaultFilename: string,
): Promise<string> {
  const res = await apiClient.get(endpoint, { responseType: 'blob' });

  const disposition = String(res.headers['content-disposition'] || '');
  let filename = defaultFilename;
  if (disposition && disposition.includes('filename=')) {
    const match = disposition.match(/filename="?([^"]+)"?/);
    if (match && match[1]) {
      filename = match[1];
    }
  }

  const contentType = String(
    res.headers['content-type'] || 'application/octet-stream',
  );
  const blob = new Blob([res.data], { type: contentType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);

  return filename;
}
