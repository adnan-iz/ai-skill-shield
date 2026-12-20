"use client"

import { useState, useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Dropzone from '@/components/upload/dropzone'
import GitHubSearch from '@/components/upload/github-search'
import UrlInput from '@/components/upload/url-input'
import { saveValidation } from '@/lib/state'
import { useToast } from '@/components/ui/toast'
import type { RepositoryMeta, SkillInput } from '@/lib/validator/types'
import type { RepositoryAudit } from '@/lib/github/repository-audit'
import { parseRepositoryUrl } from '@/lib/github/url-parsing'

type Tab = 'upload' | 'url' | 'search' | 'paste'

interface GitHubTarget {
  owner: string
  repo: string
  path: string
  url: string
  branch?: string
  sha?: string
}


function trackScan(event: 'scan_started' | 'scan_completed' | 'scan_failed') {
  const analytics = window as Window & { gtag?: (...args: unknown[]) => void }
  analytics.gtag?.('event', event, { landing_path: window.location.pathname })
}

export default function SkillScanner({ initialTab = 'url', allowRescan = false }: { initialTab?: Tab; allowRescan?: boolean }) {
  const router = useRouter()
  const { toast } = useToast()
  const [tab, setTab] = useState<Tab>(initialTab)
  const [loading, setLoading] = useState(false)
  const [pasteContent, setPasteContent] = useState('')
  const [resolutionHint, setResolutionHint] = useState('')
  const rescanStarted = useRef(false)

  const readApiError = useCallback(async (res: Response, fallback: string) => {
    try {
      const data = await res.json() as { error?: string; details?: string }
      if (typeof data.error === 'string' && data.error.length > 0) {
        return typeof data.details === 'string' && data.details.length > 0
          ? `${data.error}: ${data.details}`
          : data.error
      }
    } catch {
      // Ignore parse failures and use the fallback message below.
    }

    return fallback
  }, [])

  const validate = useCallback(async (input: SkillInput, rescan = false) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/validate${rescan ? '?rescan=true' : ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!res.ok) throw new Error(await readApiError(res, 'Validation failed'))
      const result = await res.json()
      saveValidation(result)
      const referralScanId = new URLSearchParams(window.location.search).get('refScan')
      if (referralScanId) {
        void fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: 'trust.converted', scanId: referralScanId }),
          keepalive: true,
        }).catch(() => {})
      }
      trackScan('scan_completed')
      router.push(`/validate/${result.id}`)
    } catch (err) {
      trackScan('scan_failed')
      toast('Validation failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'error')
    } finally {
      setLoading(false)
    }
  }, [readApiError, router, toast])

  const handleDropFiles = useCallback(async (files: { name: string; content: string }[]) => {
    const skillFiles = files.map(f => ({ path: f.name, content: f.content }))
    const skillInput: SkillInput = { files: skillFiles }
    trackScan('scan_started')
    await validate(skillInput)
  }, [validate])

  const handleUrlParse = useCallback(async (data: GitHubTarget, rescan = false) => {
    setLoading(true)
    trackScan('scan_started')
    setResolutionHint('')
    try {
      const res = await fetch('/api/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner: data.owner,
          repo: data.repo,
          path: data.path,
          branch: data.branch,
          sha: data.sha,
          rescan,
        }),
      })
      if (!res.ok) {
        throw new Error(await readApiError(res, 'Failed to fetch repository'))
      }
      const result = await res.json() as {
        files?: SkillInput['files']
        coverage?: SkillInput['coverage']
        owner: string
        repo: string
        path: string
        branch?: string
        sha?: string
        analyzeAllSkills?: boolean
        skillCount?: number
        repositoryAudit?: RepositoryAudit
        repositoryMeta?: RepositoryMeta
        warning?: string
        validationResultId?: string
      }
      if (result.validationResultId) {
        toast(`Analyzed all ${result.skillCount || 0} skills`, 'success')
        trackScan('scan_completed')
        router.push(`/validate/${result.validationResultId}`)
        return
      }
      if (!Array.isArray(result.files)) {
        throw new Error('GitHub did not return a scannable skill')
      }
      if (typeof result.warning === 'string' && result.warning.length > 0) {
        toast(result.warning, 'info')
      }
      const sourcePath = result.path || '(repository root)'
      const requestPath = data.path || '(repository root)'
      const resolvedHint = result.analyzeAllSkills
        ? `Found ${result.skillCount || result.files.length} skills in ${result.owner}/${result.repo}. Analyzing all skills.`
        : requestPath === sourcePath
        ? `Resolved import: ${result.owner}/${result.repo} on ${result.branch || data.branch || 'default branch'} -> ${sourcePath}`
        : `Resolved import: ${requestPath} -> ${sourcePath}`
      setResolutionHint(resolvedHint)
      if (requestPath !== sourcePath) {
        toast(resolvedHint, 'info')
      }
      await validate({
        name: result.analyzeAllSkills ? `${result.owner}/${result.repo}` : undefined,
        files: result.files,
        coverage: result.coverage,
        analyzeAllSkills: result.analyzeAllSkills,
        source: {
          type: 'github',
          url: data.url,
          owner: result.owner,
          repo: result.repo,
          path: result.path,
          branch: result.branch || data.branch,
          sha: result.sha || data.sha,
          repositoryAudit: result.repositoryAudit,
          repositoryMeta: result.repositoryMeta,
        },
      }, rescan)
    } catch (err) {
      trackScan('scan_failed')
      toast('Failed to fetch from GitHub: ' + (err instanceof Error ? err.message : 'Unknown error'), 'error')
    } finally {
      setLoading(false)
    }
  }, [readApiError, router, toast, validate])

  useEffect(() => {
    if (!allowRescan || rescanStarted.current) return
    const rescanUrl = new URLSearchParams(window.location.search).get('url')
    const target = rescanUrl ? parseRepositoryUrl(rescanUrl) : null
    if (!target) return

    const timer = window.setTimeout(() => {
      if (rescanStarted.current) return
      rescanStarted.current = true
      void handleUrlParse(target, true)
    }, 0)

    return () => window.clearTimeout(timer)
  }, [allowRescan, handleUrlParse])

  const handlePasteValidate = useCallback(async () => {
    if (!pasteContent.trim()) return
    trackScan('scan_started')
    await validate({ files: [{ path: 'SKILL.md', content: pasteContent }], source: { type: 'paste' } })
  }, [pasteContent, validate])

  return (
        <div id="upload" className="mx-auto w-full max-w-3xl mb-10 relative scroll-mt-24">
          <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-full z-0 scanner-glow pointer-events-none"></div>
          <div className="relative z-10 bg-surface-container/85 backdrop-blur-xl border border-outline-variant/60 rounded-xl overflow-hidden flex flex-col shadow-2xl">
            {/* Top Bar with Window Dots & Tabs */}
            <div className="flex flex-wrap items-center justify-between border-b border-outline-variant/50 bg-surface-container-high/70 px-4 py-2.5 gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-error/70"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-secondary/70"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-primary/70"></div>
              </div>
              <div className="flex gap-2 sm:gap-3" role="tablist" aria-label="Skill input method">
                {([['url', 'GitHub Repo'], ['search', 'Search GitHub'], ['upload', 'Upload Files'], ['paste', 'Paste SKILL.md']] as [Tab, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    role="tab"
                    aria-selected={tab === key}
                    className={`px-3 py-1 text-xs font-mono uppercase tracking-wider rounded transition-all ${
                      tab === key
                        ? 'border border-primary/40 bg-primary/15 text-primary font-bold shadow-[0_0_10px_-2px_rgba(75,226,119,0.3)]'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scanner Input Area */}
            <div className="p-6">
              {tab === 'upload' && <Dropzone onFiles={handleDropFiles} />}

              {tab === 'url' && (
                <UrlInput onParse={handleUrlParse} resolutionHint={resolutionHint} loading={loading} />
              )}

              {tab === 'search' && <GitHubSearch loading={loading} onSelect={handleUrlParse} />}

              {tab === 'paste' && (
                <div className="space-y-4">
                  <div className="relative rounded-lg border border-outline-variant/60 bg-surface-container-lowest/90 overflow-hidden input-glow">
                    <div className="border-b border-outline-variant/40 bg-surface-container-high/40 px-3 py-1.5 text-[11px] font-mono text-on-surface-variant flex items-center justify-between">
                      <span>SKILL.md &middot; UTF-8</span>
                      <span>Markdown Buffer</span>
                    </div>
                    <textarea aria-label="SKILL.md content"
                      value={pasteContent}
                      onChange={(e) => setPasteContent(e.target.value)}
                      placeholder={`---\nname: my-skill\ndescription: What your skill does and when to use it.\n---\n\n# Your Skill Instructions\n\nStart typing your SKILL.md content here...`}
                      rows={14}
                      className="w-full bg-transparent p-4 text-xs font-mono text-on-surface placeholder-on-surface-variant/40 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-on-surface-variant/60">
                      {pasteContent.length} characters
                    </span>
                    <button
                      onClick={handlePasteValidate}
                      disabled={!pasteContent.trim() || loading}
                      className="flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-on-primary hover:bg-primary-fixed disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_-3px_rgba(75,226,119,0.4)]"
                    >
                      {loading && (
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      )}
                      <span>{loading ? 'Validating...' : 'Validate Skill'}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-outline-variant/30 flex items-center justify-between text-[11px] font-mono text-on-surface-variant opacity-75">
                <span>Target: <strong className="text-on-surface font-semibold">{tab === 'url' ? 'remote_repository' : tab === 'paste' ? 'buffer_skill_md' : 'package_archive'}</strong></span>
                <span>Engine: <strong className="text-primary font-semibold">v2.0.0</strong></span>
              </div>

              <p className="mt-3 text-xs text-on-surface-secondary">Scans are processed on the server. Remove secrets before uploading. Public default-branch GitHub scans can appear in Explore.</p>
              {loading && (
                <div className="mt-4 flex items-center justify-center gap-3 rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs font-mono text-primary animate-pulse">
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <span>Executing static heuristics, runtime AST analysis, and security audit...</span>
                </div>
              )}
            </div>
          </div>
        </div>
  )
}
