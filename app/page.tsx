'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import SkillScanner from '@/components/upload/skill-scanner'

const faqItems = [
  {
    question: 'What does AI Skill Shield check?',
    answer: 'AI Skill Shield reviews AI agent skill files for exposed secrets, destructive commands, shell-execution risk, external network access, permission concerns, compatibility, and unsafe install-time behavior.',
  },
  {
    question: 'How can I scan an AI agent skill?',
    answer: 'Paste a public GitHub repository URL, upload the skill files, or paste the SKILL.md content. AI Skill Shield returns a static score, highest finding severity, evidence, and an install recommendation.',
  },
  {
    question: 'Does AI Skill Shield support repository audits?',
    answer: 'Yes. GitHub imports can inspect install scripts, workflows, registries, submodules, and repository metadata in addition to the skill files.',
  },
  {
    question: 'Can AI Skill Shield be used in automated workflows?',
    answer: 'Yes. The AI Skill Shield API supports validation, repository auditing, policy checks, comparisons, and report exports for development and CI workflows.',
  },
]

const pageSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': 'https://ai-skill-shield.suppeng.com/#application',
      name: 'AI Skill Shield',
      url: 'https://ai-skill-shield.suppeng.com/',
      applicationCategory: 'SecurityApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      description: 'Pre-install security validation and risk reporting for AI agent skills and GitHub repositories.',
      featureList: [
        'SKILL.md security validation',
        'GitHub repository auditing',
        'AI agent ecosystem compatibility checks',
        'Security policy validation',
        'SARIF, JSON, HTML, print-to-PDF, CSV, and Markdown reports',
      ],
      provider: { '@id': 'https://ai-skill-shield.suppeng.com/#organization' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqItems.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ],
}

export default function HomePage() {
  const [motionReady, setMotionReady] = useState(false)
  useEffect(() => {
    let frameId = 0
    frameId = window.requestAnimationFrame(() => {
      setMotionReady(true)
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [])

  return (
    <div
      className="home-hero-shell py-16"
      data-motion-ready={motionReady ? 'true' : 'false'}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
      <div className="mx-auto max-w-6xl px-4 flex flex-col items-center">
        {/* Tactical Hero */}
        <div className="text-center max-w-3xl mb-10">
          <div className="home-hero-badge mb-3 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-mono uppercase tracking-[0.2em] text-primary shadow-[0_0_12px_-2px_rgba(75,226,119,0.3)]">
            <span className="material-symbols-outlined text-sm">shield</span>
            PRE-INSTALL SKILL DEFENSE GATEWAY
          </div>
          <h1 className="home-hero-title text-4xl sm:text-5xl font-bold tracking-tight text-on-surface mb-3">
            Free AI Agent Skill Security Scanner
          </h1>
          <p className="home-hero-copy text-base sm:text-lg text-on-surface-secondary max-w-2xl mx-auto leading-relaxed">
            Check Claude Code, OpenClaw, Codex and Cursor skills before installation. Scan a GitHub repository or paste SKILL.md to review prompt injection, exposed secrets and risky commands.
          </p>
          <div className="mt-4 flex items-center justify-center gap-6 text-sm font-semibold">
            <Link href="/explore" className="text-primary hover:underline flex items-center gap-1 font-mono text-xs">
              Explore public GitHub scans &rarr;
            </Link>
            <Link href="/trust/github/anthropics/skills" className="text-on-surface-variant hover:text-on-surface text-xs font-mono">
              Try a sample report
            </Link>
          </div>
        </div>

        <SkillScanner allowRescan />

        {/* Quick Start Intelligence 3-Card Grid */}
        <div className="w-full max-w-4xl mb-12">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-on-surface-secondary mb-4 pl-2 border-l-2 border-primary">
            QUICK START INTELLIGENCE
          </h2>
          <div className="home-stat-grid grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="home-stat-card home-stat-card-1 bg-surface-container/70 backdrop-blur-md border border-outline-variant/50 rounded-lg p-5 hover:border-primary/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-primary/15 to-transparent rounded-bl-full pointer-events-none"></div>
              <div className="mb-3 text-primary"><span className="material-symbols-outlined text-2xl">verified_user</span></div>
              <h3 className="text-sm font-bold text-on-surface mb-1 group-hover:text-primary transition-colors">11 Validation Axes</h3>
              <p className="text-xs text-on-surface-secondary leading-relaxed">Comprehensive multidimensional analysis covering frontmatter, AST code, permissions, and supply chain.</p>
            </div>
            <div className="home-stat-card home-stat-card-2 bg-surface-container/70 backdrop-blur-md border border-outline-variant/50 rounded-lg p-5 hover:border-primary/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-error/15 to-transparent rounded-bl-full pointer-events-none"></div>
              <div className="mb-3 text-error"><span className="material-symbols-outlined text-2xl">warning</span></div>
              <h3 className="text-sm font-bold text-on-surface mb-1 group-hover:text-primary transition-colors">12 Threat Categories</h3>
              <p className="text-xs text-on-surface-secondary leading-relaxed">Real-time heuristics detecting prompt injection, credential exposure, obfuscation, and dangerous shell pipelines.</p>
            </div>
            <div className="home-stat-card home-stat-card-3 bg-surface-container/70 backdrop-blur-md border border-outline-variant/50 rounded-lg p-5 hover:border-primary/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-tertiary/15 to-transparent rounded-bl-full pointer-events-none"></div>
              <div className="mb-3 text-tertiary"><span className="material-symbols-outlined text-2xl">terminal</span></div>
              <h3 className="text-sm font-bold text-on-surface mb-1 group-hover:text-primary transition-colors">23 Agent Signatures</h3>
              <p className="text-xs text-on-surface-secondary leading-relaxed">Runtime markers for Claude, Codex, OpenClaw, Cursor, OpenAI Agents, and LangChain ecosystem tools.</p>
            </div>
          </div>
        </div>

      <section className="home-feature-shell">
        <div className="glass-card p-8">
          <h2 className="mb-6 text-center text-2xl font-bold text-on-surface">What AI Skill Shield does</h2>
          <div className="home-feature-grid grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="home-feature-card text-center">
              <span className="material-symbols-outlined mb-2 inline-block text-4xl text-shield-500">cloud_upload</span>
              <h3 className="mt-2 font-semibold text-on-surface">Upload</h3>
              <p className="mt-1 text-sm text-on-surface-secondary">
                Drop a local skill package or scan the files directly
              </p>
            </div>
            <div className="home-feature-card text-center">
              <span className="material-symbols-outlined mb-2 inline-block text-4xl text-shield-500">travel_explore</span>
              <h3 className="mt-2 font-semibold text-on-surface">Audit</h3>
              <p className="mt-1 text-sm text-on-surface-secondary">
                Review GitHub install scripts, workflows, registries, and runtime risk
              </p>
            </div>
            <div className="home-feature-card text-center">
              <span className="material-symbols-outlined mb-2 inline-block text-4xl text-shield-500">description</span>
              <h3 className="mt-2 font-semibold text-on-surface">Report</h3>
              <p className="mt-1 text-sm text-on-surface-secondary">
                Inspect score, findings, repo audit evidence, and export artifacts
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="what-is-skillshield" className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-8">
          <h2 id="what-is-skillshield" className="text-2xl font-bold text-on-surface">What is AI Skill Shield?</h2>
          <p className="mt-3 leading-7 text-on-surface-secondary">
            AI Skill Shield is an AI agent skill security scanner, validator, and checker. It helps developers and teams inspect a skill before installation by combining static validation, repository evidence, compatibility checks, and a clear install-risk report.
          </p>
          <p className="mt-3 leading-7 text-on-surface-secondary">
            It is designed for Agent Skills, SKILL.md packages, MCP-adjacent workflows, and public GitHub repositories used by AI agents.
          </p>
        </div>
        <div className="glass-card p-8">
          <h2 className="text-2xl font-bold text-on-surface">How the security check works</h2>
          <ol className="mt-4 space-y-4 text-on-surface-secondary">
            <li><strong className="text-on-surface">1. Import:</strong> provide a repository, uploaded package, or SKILL.md.</li>
            <li><strong className="text-on-surface">2. Inspect:</strong> detect security findings, permissions, compatibility, and repository risks.</li>
            <li><strong className="text-on-surface">3. Decide:</strong> review the score, evidence, install recommendation, and exportable report.</li>
          </ol>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/ai-skill-checker" className="text-sm font-semibold text-shield-700 hover:text-shield-800">Use the free AI skill checker →</Link>
            <Link href="/skill-md-validator" className="text-sm font-semibold text-shield-700 hover:text-shield-800">Validate a SKILL.md file →</Link>
            <Link href="/rules" className="text-sm font-semibold text-shield-700 hover:text-shield-800">Explore security rules →</Link>
            <Link href="/docs/api" className="text-sm font-semibold text-shield-700 hover:text-shield-800">Read the API docs →</Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="skill-security-guides" className="mt-12">
        <div className="glass-card p-8">
          <h2 id="skill-security-guides" className="text-2xl font-bold text-on-surface">AI agent skill security guides</h2>
          <p className="mt-3 max-w-3xl leading-7 text-on-surface-secondary">
            Learn how to validate SKILL.md files and review skills before adding them to your AI-agent workflow.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Link href="/skill-md-validator" className="rounded-xl border border-outline p-5 transition-colors hover:border-shield-500 hover:bg-shield-50">
              <h3 className="font-semibold text-on-surface">SKILL.md validator</h3>
              <p className="mt-2 text-sm leading-6 text-on-surface-secondary">What to validate before an agent follows a skill file.</p>
            </Link>
            <Link href="/claude-code-skill-security" className="rounded-xl border border-outline p-5 transition-colors hover:border-shield-500 hover:bg-shield-50">
              <h3 className="font-semibold text-on-surface">Claude Code skill security</h3>
              <p className="mt-2 text-sm leading-6 text-on-surface-secondary">A practical review workflow for third-party Claude Code skills.</p>
            </Link>
            <Link href="/openclaw-skill-security" className="rounded-xl border border-outline p-5 transition-colors hover:border-shield-500 hover:bg-shield-50">
              <h3 className="font-semibold text-on-surface">OpenClaw skill security</h3>
              <p className="mt-2 text-sm leading-6 text-on-surface-secondary">How to assess OpenClaw skills before installation.</p>
            </Link>
          </div>
        </div>
      </section>

      <nav aria-label="More security resources" className="mt-6 flex flex-wrap justify-center gap-5 text-primary underline">
        <Link href="/codex-skill-security">Codex skill scanner</Link>
        <Link href="/cursor-skill-security">Cursor skill scanner</Link>
        <Link href="/research">Public scan statistics and methodology</Link>
      </nav>
      <section aria-labelledby="frequently-asked-questions" className="mt-12">
        <div className="glass-card p-8">
          <h2 id="frequently-asked-questions" className="text-2xl font-bold text-on-surface">Frequently asked questions</h2>
          <dl className="mt-6 grid gap-6 md:grid-cols-2">
            {faqItems.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-semibold text-on-surface">{question}</dt>
                <dd className="mt-2 text-sm leading-6 text-on-surface-secondary">{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      </div>
    </div>
  )
}
