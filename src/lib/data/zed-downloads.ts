/** Download count for a Zed extension, read at build time. The API sends no
    CORS header, so the browser cannot ask for it; the figure is as fresh as
    the last deploy. Returns undefined on any failure so a Zed outage never
    fails the build — the modal just leaves the count out. */
export async function fetchZedDownloads(extensionId: string): Promise<number | undefined> {
  try {
    const response = await fetch(
      `https://api.zed.dev/extensions?filter=${encodeURIComponent(extensionId)}`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return undefined;
    const body = (await response.json()) as {
      data?: Array<{ id: string; download_count?: number }>;
    };
    return body.data?.find((extension) => extension.id === extensionId)?.download_count;
  } catch {
    return undefined;
  }
}
