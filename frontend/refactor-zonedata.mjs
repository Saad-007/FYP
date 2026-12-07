#!/usr/bin/env node
/**
 * Refactors src/data/kids/zoneData.js to the 2-task (visual + logic) flow.
 * Usage (from project root):  node refactor-zonedata.mjs [path]
 * Writes a .bak copy first. Prints what it changed so you can verify.
 */
import fs from 'node:fs'

const file = process.argv[2] || 'src/data/kids/zoneData.js'
let src = fs.readFileSync(file, 'utf8')
fs.writeFileSync(file + '.bak', src)

const log = (ok, msg) => console.log(`${ok ? '✔' : '✖ NOT APPLIED:'} ${msg}`)

// ── 1. Strip every `story: { ... }` block (brace matching that skips string literals) ──
function findBlockEnd(s, openIdx) {
  let depth = 0
  for (let i = openIdx; i < s.length; i++) {
    const c = s[i]
    if (c === '"' || c === "'" || c === '`') {
      const q = c
      i++
      while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++ }
      continue
    }
    if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue }
    if (c === '{') depth++
    if (c === '}') { depth--; if (depth === 0) return i }
  }
  return -1
}

let removed = 0
const storyRe = /^[ \t]*story:\s*\{/m
for (;;) {
  const m = storyRe.exec(src)
  if (!m) break
  const open = src.indexOf('{', m.index)
  const end = findBlockEnd(src, open)
  if (end === -1) { console.error('Unbalanced braces near story block, aborting.'); process.exit(1) }
  let cut = end + 1
  if (src[cut] === ',') cut++
  if (src[cut] === '\r') cut++
  if (src[cut] === '\n') cut++
  src = src.slice(0, m.index) + src.slice(cut)
  removed++
}
log(removed === 24, `removed ${removed} story blocks (expected 24)`)

// ── 2. XP + task types ──
const xpRe = /export const XP_MAP = \{[^}]*\};/
log(xpRe.test(src), 'XP_MAP → visual 100 / logic 125')
src = src.replace(xpRe, 'export const XP_MAP = { visual: 100, logic: 125 };')

const ttRe = /export const TASK_TYPES = \[[\s\S]*?\n\];/
log(ttRe.test(src), 'TASK_TYPES → visual + logic')
src = src.replace(ttRe, `export const TASK_TYPES = [
  { id: 'visual', label: 'Visual Task', icon: 'Paintbrush', color: '#EC4899', bg: '#FDF2F8', xp: 100, desc: 'Draw, Sort & Spot' },
  { id: 'logic',  label: 'Logic Task',  icon: 'Puzzle',     color: '#10B981', bg: '#F0FDF4', xp: 125, desc: 'Real-Life Logic Puzzle' },
];`)

// ── 3. Invalid lucide icon names (fall back to a question mark) ──
const iconFixes = [["icon: 'Plant'", "icon: 'Sprout'"], ["icon: 'Soccer'", "icon: 'Trophy'"]]
for (const [a, b] of iconFixes) {
  const had = src.includes(a)
  src = src.split(a).join(b)
  log(had, `${a} → ${b}`)
}

// ── 4. Buddy starters (kid-voiced, sent as the child's first message) ──
const starters = `
// Optional conversation starters for the AI Buddy hub, shown after a zone is finished.
// Written in the child's voice because the hub sends them as the child's first message.
export const BUDDY_STARTERS = {
  'zone-1':  'How does AI help me every day?',
  'zone-2':  'Why does keeping things organized help?',
  'zone-3':  'Help me plan my morning routine step by step',
  'zone-4':  'What should I do when I make a mistake while learning?',
  'zone-5':  'How can a smart camera help me explore nature?',
  'zone-6':  'What kind things can I say to a friend who feels sad?',
  'zone-7':  'Can you explain a school topic without giving me the answer?',
  'zone-8':  'How can I balance screen time and playing outside?',
  'zone-9':  'What are the rules for crossing the street safely?',
  'zone-10': 'What should I do when I feel sick?',
  'zone-11': 'Help me plan my afternoon with homework and play',
  'zone-12': 'How do I check if something I read is true?',
  'zone-13': 'How do I take good care of my tablet?',
  'zone-14': 'What should I do if I get lost in a mall?',
  'zone-15': 'How can I tell if something online is just a rumor?',
  'zone-16': 'Can we talk about what I learned so far?',
  'zone-17': 'How can I help keep my park clean?',
  'zone-18': 'How can I save water and electricity at home?',
  'zone-19': 'Why do apps keep showing me the next video?',
  'zone-20': 'Should I save my pocket money or spend it?',
  'zone-21': 'What should I do if a stranger messages me in a game?',
  'zone-22': 'How do I make a strong password?',
  'zone-23': 'What do plants need to grow?',
  'zone-24': 'How do I take care of a pet that looks sick?',
};
for (const [id, s] of Object.entries(BUDDY_STARTERS)) {
  if (ZONE_CURRICULUM[id]) ZONE_CURRICULUM[id].buddyStarter = s;
}

`
const anchor = 'export const ZONES_LIST'
log(src.includes(anchor) && !src.includes('BUDDY_STARTERS'), 'added BUDDY_STARTERS')
if (!src.includes('BUDDY_STARTERS')) src = src.replace(anchor, starters.trimStart() + anchor)

fs.writeFileSync(file, src)
console.log(`\nDone. Backup at ${file}.bak. Remaining 'story' mentions:`,
  (src.match(/\bstory\b/g) || []).length, '(should be 0 outside comments)')