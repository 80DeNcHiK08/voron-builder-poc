const SHORT_SHA_LENGTH = 7

export function formatBuildInfo(sha: string | undefined): string {
  const trimmed = sha?.trim() ?? ''
  return `Build ${trimmed === '' ? 'dev' : trimmed.slice(0, SHORT_SHA_LENGTH)}`
}

/** The single place the build-time commit is read. */
export const buildInfo = formatBuildInfo(typeof __GIT_SHA__ === 'string' ? __GIT_SHA__ : undefined)
