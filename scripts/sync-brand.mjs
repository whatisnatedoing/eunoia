#!/usr/bin/env node
/**
 * brand/tokens.css is the one source of truth for the website and admin.
 *   node scripts/sync-brand.mjs          copy it into apps/web and apps/admin
 *   node scripts/sync-brand.mjs --check  fail if a copy is stale, or if the mobile
 *                                        app's colours drifted from the tokens
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(root, 'brand/tokens.css'), 'utf8')
const BANNER = '/* GENERATED from brand/tokens.css by scripts/sync-brand.mjs. Edit that file, not this one. */\n'
const targets = ['apps/web/src/styles/tokens.css', 'apps/admin/src/tokens.css'].map((p) => join(root, p))
const check = process.argv.includes('--check')
let bad = 0

for (const t of targets) {
  const want = BANNER + source
  const have = existsSync(t) ? readFileSync(t, 'utf8') : ''
  if (have === want) continue
  if (check) { console.error(`stale: ${t.replace(root + '/', '')}`); bad++ }
  else { writeFileSync(t, want); console.log(`wrote ${t.replace(root + '/', '')}`) }
}

if (check) {
  // Every hex colour in brand/tokens.css should exist in the mobile app's tokens, except
  // ones that are intentionally web-only. Mist is app-only, so it's checked the other way.
  const mobile = readFileSync(join(root, 'apps/mobile/src/theme/tokens.ts'), 'utf8').toLowerCase()
  const hexes = [...new Set(source.match(/#[0-9a-fA-F]{6}\b/g) ?? [])].map((h) => h.toLowerCase())
  const WEB_ONLY = new Set(['#ffffff', '#e4dbf3'].map((h) => h.toLowerCase()))
  const missing = hexes.filter((h) => !WEB_ONLY.has(h) && !mobile.includes(h))
  for (const h of missing) { console.error(`in brand/tokens.css but not in apps/mobile tokens.ts: ${h}`); bad++ }
  if (!bad) console.log('brand tokens are in sync')
}
process.exit(bad ? 1 : 0)
