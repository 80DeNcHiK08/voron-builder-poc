const SHORT_SHA_LENGTH = 7

/** Pure formatter for the footer label; `GIT_SHA` unknown means a local build. */
export function formatBuildLabel(sha: string | undefined): string {
  const trimmed = sha?.trim() ?? ''
  return `Build ${trimmed === '' ? 'dev' : trimmed.slice(0, SHORT_SHA_LENGTH)}`
}

/** The only place that reads the build-time constant. */
export const buildLabel = formatBuildLabel(__GIT_SHA__)
