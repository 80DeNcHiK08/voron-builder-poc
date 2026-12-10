/**
 * Vocabulary of all user-facing text, keyed by message id. Placeholders look
 * like `{name}`. Translating the app means providing another `Vocabulary`.
 */
export const messages = {
  'problem.unknown': '{id} is not in the catalog',
  'problem.missing-requirement': '{id} requires {requires}',
  'problem.conflict': '{id} conflicts with {with}',
  'problem.replace-clash': '{first} and {second} both replace {part}',
  'ui.configurator.title': 'Configurator',
  'ui.configurator.placeholder':
    'Placeholder options to show the resolver at work. This is not real Voron data.',
  'ui.configurator.consistent': 'Selection is consistent.',
  'ui.build.export': 'Export build',
  'ui.build.import': 'Import build',
  'ui.build.share': 'Copy share link',
  'ui.build.share-copied': 'Share link copied.',
  'ui.build.share-too-long':
    'This build is too large for a share link. Export it as a file instead.',
  'ui.build.error.corrupt': 'This link is broken',
  'ui.build.error.newer-version': 'This link is from a newer version',
  'ui.build.error.unknown-printer': 'Unknown printer',
} as const

export type MessageKey = keyof typeof messages
export type Vocabulary = Record<MessageKey, string>

/** Looks up a message and fills its placeholders. */
export function t(
  key: MessageKey,
  params: Record<string, string> = {},
  vocabulary: Vocabulary = messages,
): string {
  return vocabulary[key].replace(/\{(\w+)\}/g, (match, name: string) => params[name] ?? match)
}
