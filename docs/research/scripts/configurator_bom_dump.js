// Reproduces the BoM tables in docs/research/2.4r2-base-bom.md.
//
// How to run: open https://vorondesign.com/voron2.4 in a browser, open the
// developer console, paste this file and press Enter. It runs the site's own
// generator (`update_final_stats`) for every combination of size, joints, feed
// and cable chains, and prints one flat object per combination. It writes
// nothing to disk: the page's Download button is never clicked.
//
// Source of the generator (checked 2026-12-15, hashes in the research doc):
//   https://vorondesign.com/js/bom_2.4.js
//   https://vorondesign.com/js/configurator_2.4.js
//   https://vorondesign.com/js/common.js

(async () => {
  const baseBomSource = await (await fetch('/js/bom_2.4.js')).text()
  const flatten = (bom) => {
    const out = {}
    for (const [category, parts] of Object.entries(bom)) {
      for (const [name, quantity] of Object.entries(parts)) out[`${category}|${name}`] = quantity
    }
    return out
  }
  const results = {}
  for (const size of ['250', '300', '350'])
    for (const joint of ['blind', 'misumi', 'openbuilds'])
      for (const feed of ['direct', 'bowden'])
        for (const chain of ['generic', 'igus']) {
          // `bom` is a global that the generator mutates, so reload it each time.
          ;(0, eval)(baseBomSource)
          $('#option-fresh-build').prop('checked', true)
          $(`input[name=size-options][value=${size}]`).prop('checked', true)
          $(`input[name=joint-options][value=${joint}]`).prop('checked', true)
          $(`input[name=feed-options][value=${feed}]`).prop('checked', true)
          $(`input[name=chain-options][value=${chain}]`).prop('checked', true)
          update_final_stats()
          results[[size, joint, feed, chain].join('/')] = flatten(window.bom)
        }
  console.log(JSON.stringify(results))
  window.__bomResults = results
})()
