import type { Attribution as AttributionData } from '@voron-builder/core'

export function Attribution({ attribution }: { attribution: AttributionData }) {
  const { title, authors, license, sourceUrl, commit } = attribution
  const href = commit ? `${sourceUrl.replace(/\/$/, '')}/tree/${commit}` : sourceUrl
  return (
    <p className="text-sm text-slate-600" data-testid="attribution">
      Derived from {title} by {authors.join(', ')}, licensed {license}.{' '}
      <a href={href} className="underline" rel="noreferrer">
        {commit ? `Source at ${commit.slice(0, 7)}` : 'Source'}
      </a>
    </p>
  )
}
