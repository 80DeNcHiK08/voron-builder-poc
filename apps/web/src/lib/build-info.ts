const SHORT_SHA_LENGTH = 7

/** Formats the footer text for a commit SHA; an empty or missing SHA means a dev build. */
export function formatBuildLabel(sha: string | undefined): string {
  const trimmed = sha?.trim() ?? ''
  return `Build ${trimmed === '' ? 'dev' : trimmed.slice(0, SHORT_SHA_LENGTH)}`
}

// The only place that reads the build-time constant.
export const BUILD_LABEL = formatBuildLabel(__GIT_SHA__)
