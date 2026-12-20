import Link from 'next/link'
import SkillScanner from '@/components/upload/skill-scanner'

const title = 'Codex Skill Security Scanner'
const description = 'Scan a Codex skill and trace its SKILL.md instructions to helper scripts, package changes and external services before using it in a repository.'
export const metadata = { title, description, alternates: { canonical: '/codex-skill-security' }, openGraph: { title, description, url: '/codex-skill-security' } }

export default function CodexScanner() {
  return <article className="mx-auto max-w-4xl space-y-7 px-5 py-12 leading-7">
    <h1 className="text-4xl font-bold">Codex skill security scanner</h1>
    <p>Before giving a Codex skill access to a working tree, check the instructions and the files they reference. Scan the repository to include setup scripts. Pasting SKILL.md alone covers only the text supplied.</p>
    <SkillScanner />
    <section className="glass-card space-y-4 p-7">
      <h2 className="text-2xl font-bold">Would a test-writing skill change my build?</h2>
      <p>Consider a skill that promises to add unit tests. Its setup step installs a test runner and updates a lockfile. That may be appropriate for a new project, but it changes the dependency graph in an existing one.</p>
      <ol className="list-decimal space-y-3 pl-5">
        <li>Read the trigger description. Verify that the skill only activates for the testing tasks you expect.</li>
        <li>Follow references to scripts and check package lifecycle hooks. Compare them with the test command already used by your project.</li>
        <li>Try a disposable checkout without deployment credentials. Inspect the diff for workflow, dependency and configuration changes before keeping the generated tests.</li>
      </ol>
      <p>Record the reviewed commit. A later update may change helper files while leaving SKILL.md unchanged.</p>
    </section>
    <Link className="underline" href="/compare">Compare scan results</Link> · <Link className="underline" href="/research">Read the methodology</Link>
  </article>
}
