import type { ExplorerMetaItem } from './explorer'
import { githubTrustPath, parseGitHubTrustTarget } from './trust'

export const PAGE_SIZE = 12
export const guidePaths = [
  '/ai-skill-checker', '/skill-md-validator', '/claude-code-skill-security',
  '/openclaw-skill-security', '/codex-skill-security', '/cursor-skill-security',
]
export const corePaths = ['/', ...guidePaths, '/explore', '/compare', '/rules', '/docs/api', '/research']

export function directoryPage(page: number) {
  return page > 1 ? `/explore?page=${page}` : '/explore'
}

export function reportPaths(items: ExplorerMetaItem[]) {
  const paths = new Set<string>()
  for (const item of items) {
    if (!item.complete || !item.skillName.trim() || item.skillName === 'unnamed-skill') continue
    const target = parseGitHubTrustTarget(item.owner, item.repo, item.path)
    if (!target || [target.owner, target.repo, ...target.path.split('/')].some(part => part === '.' || part === '..')) continue
    paths.add(githubTrustPath(target))
  }
  return [...paths]
}
