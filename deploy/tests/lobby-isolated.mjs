// Generate one transaction for an isolated run in a database with ko_live tables.
// No production rows copied. No function in the public schema is changed.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const fn = read('../lobby.sql').split('revoke all')[0]
  .replaceAll('ko_live.', 'pg_temp.')
  .replaceAll('public.ko_live_v3', 'pg_temp.ko_live_v3')
  .replace('security definer', 'security invoker')
assert(fn.startsWith('create function pg_temp.ko_live_v3('))
assert(!fn.includes('ko_live.') && !fn.includes('public.'))
const test = read('./lobby-isolated.sql')
process.stdout.write('begin;\n' + test.replace('-- prepend the candidate via lobby-isolated.mjs', () => fn) + '\nrollback;\n')
