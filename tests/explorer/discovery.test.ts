import { expect, test, vi } from 'vitest'
import { explorerItemFromMeta } from '@/lib/explorer'
import { reportPaths } from '@/lib/discovery'
import { getRecentExplorerItems } from '@/lib/store'
import { generateMetadata } from '@/app/explore/page'
import sitemap from '@/app/sitemap'

vi.mock('@/lib/store', () => ({ getRecentExplorerItems: vi.fn() }))

const item = explorerItemFromMeta({
  id: 'internal-id', sourceOwner: 'example', sourceRepo: 'skills', sourcePath: 'editor/docs',
  sourceType: 'github', skillName: 'docs', overallScore: 91, riskLevel: 'low', findingsCount: 1,
  category: 'Documents', description: '', searchable: '', scanComplete: true,
})!

test('only complete named targets with valid paths are advertised, once', () => {
  expect(reportPaths([item, item, { ...item, complete: false, repo: 'partial' },
    { ...item, path: '../invalid' }, { ...item, skillName: '', repo: 'empty' },
    { ...item, owner: '..' }, { ...item, path: './invalid' },
  ])).toEqual(['/trust/github/example/skills/editor/docs'])
})

test('each page gets a canonical and search filters stay out of the index', async () => {
  const metadata = (params: Record<string,string>) => generateMetadata({ searchParams: Promise.resolve(params) })
  expect((await metadata({ page: '1' })).alternates?.canonical).toBe('/explore')
  expect((await metadata({ page: '3' })).alternates?.canonical).toBe('/explore?page=3')
  expect((await metadata({ q: 'test' })).robots).toMatchObject({ index: false })
})

test('sitemap includes pagination and excludes transient result URLs', async () => {
  vi.mocked(getRecentExplorerItems).mockResolvedValueOnce(Array.from({length: 13}, (_, n) => ({...item, repo: 'repo-' + n})))
  const urls = (await sitemap()).map(entry => entry.url)
  expect(urls.some(url => url.endsWith('/explore?page=2'))).toBe(true)
  expect(urls.filter(url => url.includes('/trust/github/'))).toHaveLength(13)
  expect(urls.join()).not.toContain('internal-id')
})

test('core pages survive an unavailable directory', async () => {
  vi.mocked(getRecentExplorerItems).mockRejectedValueOnce(new Error('offline'))
  expect((await sitemap()).some(entry => entry.url.endsWith('/skill-md-validator'))).toBe(true)
})
