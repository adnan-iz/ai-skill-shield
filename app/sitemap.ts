import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { getRecentExplorerItems } from '@/lib/store'
import { corePaths, directoryPage, PAGE_SIZE, reportPaths } from '@/lib/discovery'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [...corePaths]
  try {
    const items = await getRecentExplorerItems()
    for (let page = 2; page <= Math.ceil(items.length / PAGE_SIZE); page++) {
      paths.push(directoryPage(page))
    }
    paths.push(...reportPaths(items))
  } catch {
    console.error('Public report index unavailable. Serving core sitemap only.')
  }
  return paths.map(path => ({ url: new URL(path, SITE_URL).href }))
}
