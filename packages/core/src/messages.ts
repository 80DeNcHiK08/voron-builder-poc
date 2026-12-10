/**
 * Vocabulary of all user-facing text, keyed by message id. Placeholders look
 * like `{name}`. Translating the app means providing another `Vocabulary`.
 */
export const messages = {
  'problem.unknown': '{id} is not in the catalog',
  'problem.missing-requirement': '{id} requires {requires}',
  'problem.conflict': '{id} conflicts with {with}',
  'problem.replace-clash': '{first} and {second} both replace {part}',
  'problem.unknown-kit': 'The kit {id} is not in the catalog',
  'problem.kit-size': 'The kit {kit} is not offered in size {size}',
  'problem.unknown-group': 'The option group {group} is not in the catalog',
  'problem.unknown-choice': '{choice} is not a choice of the option group {group}',
  'problem.unknown-mod': 'The mod {id} is not in the catalog',
  'note.kit-revision': 'The build was made with revision {saved} of the kit {kit}; the catalog has revision {current}',
  'note.mod-version': 'The build was made with version {saved} of the mod {mod}; the catalog has version {current}',
  'ui.configurator.title': 'Configurator',
  'ui.configurator.consistent': 'Selection is consistent.',
  'ui.kit': 'Kit',
  'ui.kit.none': 'No kit',
  'ui.size': 'Size',
  'ui.options': 'Options',
  'ui.mods': 'Mods',
  'ui.mods.none': 'No mods in the catalog yet.',
  'ui.mods.from-kit': 'from kit',
  'ui.notes': 'Notes',
  'ui.bom.title': 'Bill of materials',
  'ui.bom.in-kit': 'In kit',
  'ui.bom.buy': 'Buy separately',
  'ui.bom.print': 'Print',
  'ui.bom.leftover': 'Kit parts left over',
  'ui.bom.empty': 'Nothing here.',
  'ui.bom.category': 'Category',
  'ui.bom.colour': 'Colour',
  'ui.bom.export-csv': 'Export BoM (CSV)',
  'ui.bom.export-markdown': 'Export BoM (Markdown)',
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
