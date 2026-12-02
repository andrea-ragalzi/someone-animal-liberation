# Someone — notes for Claude

- Before any visual, copy, imagery, navigation or metadata change, load the `someone-design-system` skill (`.claude/skills/someone-design-system/SKILL.md`). It holds the tokens, page compositions, ethical content boundaries and testing workflow.
- Educational content lives in `src/content/{en,it,es}/*.md` with stable section IDs. UI strings live in `src/i18n/messages.ts`, in all three languages. Run `npm run validate` after editorial changes.
- Reading pages are prerendered and must stay under 12KB of script. Add enhancements to `src/enhance.ts` (vanilla), not React hydration.
- Verify with real screenshots (`node scripts/screenshots.mjs`, mobile first) plus `npm run lint && npm run typecheck && npm test && npx playwright test` against a fresh `npm run build`.
