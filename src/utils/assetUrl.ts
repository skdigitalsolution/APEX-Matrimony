// Homepage image paths are local public/ paths, relative to the deployment base.
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}
