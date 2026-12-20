import Link from 'next/link'
import SkillScanner from '@/components/upload/skill-scanner'

const title = 'Cursor Skill Security Scanner'
const description = 'Review a Cursor agent skill for unexpected workspace access, external transfers and instructions that change project files.'
export const metadata = { title, description, alternates: { canonical: '/cursor-skill-security' }, openGraph: { title, description, url: '/cursor-skill-security' } }

export default function CursorScanner() {
  return <article className="mx-auto max-w-4xl space-y-7 px-5 py-12 leading-7">
    <h1 className="text-4xl font-bold">Cursor skill security scanner</h1>
    <p>Check a third-party skill before adding it to a shared workspace. Review which files it reads, what it writes and whether it sends project context to an external service.</p>
    <SkillScanner />
    <section className="glass-card space-y-4 p-7">
      <h2 className="text-2xl font-bold">Does a documentation helper need my whole workspace?</h2>
      <p>Imagine a skill that generates a README from the current folder. A request to include every file could capture local settings, private drafts and test fixtures. Even a legitimate summarization service may be unsuitable for confidential code.</p>
      <h3 className="font-bold">Before enabling the skill</h3>
      <p>Look for file selection instructions and destination domains. Check whether exclusions cover local configuration and hidden folders. Ask whether the task works with only the public source files.</p>
      <h3 className="font-bold">Before sharing with teammates</h3>
      <p>Test with synthetic files in an isolated workspace. Review changes to shared instructions and editor settings separately from the generated documentation. A static scan cannot verify what a remote service retains.</p>
    </section>
    <Link className="underline" href="/skill-md-validator">Review a SKILL.md file</Link> · <Link className="underline" href="/research">Read the methodology</Link>
  </article>
}
