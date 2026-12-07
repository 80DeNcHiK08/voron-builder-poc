const SHORT_SHA_LENGTH = 7

/** Formats the footer label from a commit sha; falls back to `dev` when unknown. */
export function formatBuildLabel(sha: string | undefined): string {
  const trimmed = sha?.trim() ?? ''
  return `Build ${trimmed === '' ? 'dev' : trimmed.slice(0, SHORT_SHA_LENGTH)}`
}

/** The only place the build-time commit constant is read. */
export const buildLabel = formatBuildLabel(__GIT_SHA__)
