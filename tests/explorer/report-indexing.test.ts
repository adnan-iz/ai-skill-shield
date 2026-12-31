import { expect, test, vi } from 'vitest'
import { reportPaths } from '@/lib/discovery'
import { explorerItemFromMeta, type ExplorerMetaRow } from '@/lib/explorer'
import { getPublicTrustReadModel } from '@/lib/trust-server'
import { generateMetadata } from '@/app/trust/github/[owner]/[repo]/[[...path]]/page'
import nextConfig from '@/next.config'
import type { DecisionApproval, ReviewStatus } from '@/lib/review/types'

vi.mock('@/lib/trust-server', () => ({ getPublicTrustReadModel: vi.fn() }))

async function robots(options: { critical?: boolean; coverage?: 'complete' | 'partial'; review?: { status: ReviewStatus; approvals: DecisionApproval[] } }) {
  const result = {
    skillName: 'docs', overallScore: 70, riskLevel: options.critical ? 'critical' : 'low',
    summary: { criticalCount: options.critical ? 1 : 0, highCount: 0 }, findings: [],
    skillPreview: { frontmatter: {}, body: '', fileTree: [] },
    coverage: { status: options.coverage ?? 'complete', discoveredFiles: 1, inspectedFiles: 1, skippedFiles: [] },
    dependencyAdvisories: { status: 'complete', checkedPackages: 0 },
  }
  const review = options.review
    ? { status: options.review.status, decisions: options.review.approvals.map(approvalStatus => ({ approvalStatus })) }
    : null
  vi.mocked(getPublicTrustReadModel).mockResolvedValueOnce({ original: result, effective: result, review, verifiedRescan: null } as never)
  return (await generateMetadata({ params: Promise.resolve({ owner: 'example', repo: 'skills' }) })).robots
}

const noindex = { index: false, follow: true }

test('complete reports without a blocking verdict are indexable', async () => {
  expect(await robots({})).toBeUndefined()
  expect(await robots({ coverage: 'partial' })).toEqual(noindex)
})

test('Do Not Install reports stay out of the index until a person decides', async () => {
  expect(await robots({ critical: true })).toEqual(noindex)
  expect(await robots({ critical: true, review: { status: 'awaiting_approval', approvals: ['approved', 'pending'] } })).toEqual(noindex)
  // The AI reviewer can complete a review alone; that is not a human decision.
  expect(await robots({ critical: true, review: { status: 'completed', approvals: ['not_required'] } })).toEqual(noindex)
  expect(await robots({ critical: true, review: { status: 'completed', approvals: ['approved'] } })).toBeUndefined()
  expect(await robots({ critical: true, review: { status: 'completed', approvals: ['rejected'] } })).toBeUndefined()
  expect(await robots({ critical: true, coverage: 'partial', review: { status: 'completed', approvals: ['approved'] } })).toEqual(noindex)
})

test('the sitemap leaves out blocked reports, including rows saved before the verdict column', () => {
  const row: ExplorerMetaRow = {
    id: 'id', sourceOwner: 'example', sourceRepo: 'skills', sourcePath: null, sourceType: 'github', skillName: 'docs',
    overallScore: 91, riskLevel: 'low', findingsCount: 0, category: null, description: null, searchable: null, scanComplete: true,
  }
  const paths = (extra: Partial<ExplorerMetaRow>) => reportPaths([explorerItemFromMeta({ ...row, ...extra })!])
  expect(paths({ installBlocked: false })).toHaveLength(1)
  expect(paths({ installBlocked: true })).toEqual([])
  expect(paths({ installBlocked: null })).toHaveLength(1)
  expect(paths({ installBlocked: null, riskLevel: 'critical' })).toEqual([])
})

test('the old hostname redirects pages but not API calls', async () => {
  const rule = (await nextConfig.redirects!()).find(item => item.has?.some(has => has.value === 'aiskillshield.suppeng.com'))
  expect(rule).toMatchObject({ permanent: true })
  expect(rule!.destination).toMatch(/^https:\/\/ai-skill-shield\.suppeng\.com\//)
  expect(rule!.source).toContain('(?!api/')
})
