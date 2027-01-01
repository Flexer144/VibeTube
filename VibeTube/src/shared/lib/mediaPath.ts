// Only clean up objects belonging to this project's public Storage endpoint.
export function mediaPath(url: string | null | undefined, bucket: string, project: string) {
  if (!url) return null;
  try {
    const target = new URL(url);
    const prefix = '/storage/v1/object/public/' + bucket + '/';
    if (target.origin !== new URL(project).origin || !target.pathname.startsWith(prefix)) return null;
    const parts = target.pathname.slice(prefix.length).split('/').map(decodeURIComponent);
    if (parts.some(part => !part || part === '.' || part === '..' || part.includes("\0") || /[\\/]/.test(part))) return null;
    return parts.join('/');
  } catch {
    return null;
  }
}
