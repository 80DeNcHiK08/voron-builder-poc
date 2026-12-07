/** Commit the app was built from; injected by Vite from `GIT_SHA`. Empty when unknown. */
export const GIT_SHA: string = __GIT_SHA__

export function formatBuildLabel(sha: string | undefined): string {
  const trimmed = sha?.trim() ?? ''
  return `Build ${trimmed === '' ? 'dev' : trimmed.slice(0, 7)}`
}

export const BUILD_LABEL = formatBuildLabel(GIT_SHA)
