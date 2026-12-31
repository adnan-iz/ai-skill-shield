import type { ExplorerMetaItem } from './explorer'
import type { InstallDecision } from './report/install-decision'
import type { DecisionApproval, ReviewStatus } from './review/types'
import { githubTrustPath, parseGitHubTrustTarget } from './trust'
import type { ValidationResult } from './validator/types'

export const PAGE_SIZE = 12
export const guidePaths = [
  '/ai-skill-checker', '/skill-md-validator', '/claude-code-skill-security',
  '/openclaw-skill-security', '/codex-skill-security', '/cursor-skill-security',
]
export const corePaths = ['/', ...guidePaths, '/explore', '/compare', '/rules', '/docs/api', '/research']

export function directoryPage(page: number) {
  return page > 1 ? `/explore?page=${page}` : '/explore'
}

/** Search engines get complete scans only, and a blocking verdict only after a person has decided on it. */
export function isReportIndexable(
  result: Pick<ValidationResult, 'coverage' | 'dependencyAdvisories'>,
  verdict: InstallDecision['label'],
  review: { status: ReviewStatus; decisions: { approvalStatus: DecisionApproval }[] } | null,
): boolean {
  if (result.coverage?.status !== 'complete' || result.dependencyAdvisories?.status === 'unavailable') return false
  if (verdict !== 'Do Not Install') return true
  // A review also completes when the AI proposes no changes, so look for an actual human decision.
  return review?.status === 'completed'
    && review.decisions.some(item => item.approvalStatus === 'approved' || item.approvalStatus === 'rejected')
}

/** Reports to advertise in the sitemap. Reviewed blocking reports stay reachable through links only. */
export function reportPaths(items: ExplorerMetaItem[]) {
  const paths = new Set<string>()
  for (const item of items) {
    if (!item.complete || item.installBlocked || !item.skillName.trim() || item.skillName === 'unnamed-skill') continue
    const target = parseGitHubTrustTarget(item.owner, item.repo, item.path)
    if (!target || [target.owner, target.repo, ...target.path.split('/')].some(part => part === '.' || part === '..')) continue
    paths.add(githubTrustPath(target))
  }
  return [...paths]
}
