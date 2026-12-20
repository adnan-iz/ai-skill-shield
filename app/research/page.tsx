import Link from 'next/link'
import { getRecentExplorerItems } from '@/lib/store'
import { githubTrustPath } from '@/lib/trust'

export const dynamic = 'force-dynamic'
const title = 'AI agent skill security statistics and scan methodology'
const description = 'Explore live counts of public GitHub skill scans by category, review scan coverage and learn how to interpret automated findings.'
export const metadata = { title, description, alternates: { canonical: '/research' }, openGraph: { title, description, url: '/research' } }

export default async function Research() {
  const items = await getRecentExplorerItems()
  const complete = items.filter(item => item.complete)
  const flagged = complete.filter(item => item.riskLevel === 'high' || item.riskLevel === 'critical')
  const categories = [...new Set(items.map(item => item.category))].sort()
  const vendors = new Map<string, number>()
  for (const item of items) vendors.set(item.vendor, (vendors.get(item.vendor) ?? 0) + 1)
  return (
    <article className="mx-auto max-w-4xl space-y-8 px-5 py-12 leading-7 text-on-surface">
      <header>
        <p className="font-mono text-sm text-primary">AI Skill Shield · Live directory analysis</p>
        <h1 className="my-4 text-4xl font-bold">AI agent skill security statistics</h1>
        <p>Snapshot generated {new Date().toISOString().slice(0, 10)} UTC. Counts update with the public scan directory.</p>
      </header>
      <section className="glass-card p-6">
        <h2 className="mb-3 text-xl font-bold">How often do scans flag high or critical risk?</h2>
        {complete.length ? <p>Of {items.length} public targets, {complete.length} have complete coverage. The scanner flagged {flagged.length} of those {complete.length} targets ({(100 * flagged.length / complete.length).toFixed(1)}%) as high or critical. These are automated flags. Human review may change the assessment.</p> :
          <p>There are no complete scans in the current sample. A rate cannot be calculated.</p>}
        <p className="mt-3">A target is a repository or a path in one. A repository containing dozens of skills can count once. The sample reflects submissions to this service and cannot estimate the prevalence of malicious skills across GitHub.</p>
      </section>
      {items.length > 0 && <section>
        <h2 className="text-2xl font-bold">Scan coverage by category</h2>
        <div className="overflow-x-auto">
          <table className="mt-4 w-full text-left text-sm">
            <thead><tr>{['Category', 'Targets', 'Complete', 'High or critical among complete'].map(label => <th key={label} className="p-2">{label}</th>)}</tr></thead>
            <tbody>{categories.map(category => {
              const group = items.filter(item => item.category === category)
              return <tr className="border-t border-outline-variant" key={category}>
                <th className="p-2"><Link className="text-primary underline" href={{ pathname: '/explore', query: { category } }}>{category}</Link></th>
                <td className="p-2">{group.length}</td><td className="p-2">{group.filter(item => item.complete).length}</td>
                <td className="p-2">{flagged.filter(item => item.category === category).length}</td>
              </tr>
            })}</tbody>
          </table>
        </div>
        <h3 className="mt-6 font-bold">Most represented GitHub owners</h3>
        <div className="mt-2 flex flex-wrap gap-4">{[...vendors].sort((a,b) => b[1]-a[1]).slice(0,8).map(([vendor,n]) =>
          <Link key={vendor} className="underline" href={{ pathname: '/explore', query: { vendor } }}>{vendor} ({n})</Link>)}</div>
      </section>}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">How the sample is built</h2>
        <p>We take up to 10,000 recent named, durable GitHub scans, keep the most recent record per owner, repository and path, and group them by keywords in the name, path and description. Categories can be approximate. The directory cache can delay updates.</p>
        <p>We count original scan results with complete coverage and no reported dependency advisory outage. Missing coverage stays outside the rate. Reviewed reports may show a different verdict. The same repository can appear at multiple paths.</p>
        <h2 className="text-2xl font-bold">Why can a high score come with a warning?</h2>
        <p>A score summarizes many checks. One critical finding can still block an installation. The directory marks critical results as restricted. Scores below 40 also fall into that band. Scores of 80 or higher qualify for trusted status only with complete coverage and no high or critical risk.</p>
        <p>Check the file and line first. A README example may describe a command an installer never runs. A SKILL.md instruction can direct an agent to run that same command. Follow the actual entry point and compare the permissions required with the intended task.</p>
        <p><Link className="underline" href="/rules">Read the rules</Link> · <Link className="underline" href="/explore">Inspect the directory</Link> · <Link className="underline" href="/ai-skill-checker">Check a skill</Link></p>
      </section>
      {complete.length > 0 && <section><h2 className="mb-3 text-xl font-bold">Recent complete scans</h2>
        <ul>{complete.slice(0,8).map(item => <li key={item.resultId}><Link prefetch={false} className="break-all text-primary underline" href={githubTrustPath(item)}>{item.owner}/{item.repo}{item.path && '/' + item.path}</Link></li>)}</ul>
      </section>}
    </article>
  )
}
