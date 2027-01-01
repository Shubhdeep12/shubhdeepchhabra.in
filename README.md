# Shubhdeep Chhabra Portfolio

https://okshubh.in/

## Homepage effect

`HOME_EFFECT` selects one effect at build time. The default is `window`. Set `HOME_EFFECT=none` for a plain homepage. Restart the dev server after changing the setting locally, or rebuild to roll it out.

Keep each variant in its own folder under `src/components/home/effects/` and register it in `app/page.tsx`. The site theme and paper reading mode are independent of this choice.

## Résumé PDF

`pnpm install` installs a local Git pre-commit hook. Edit `src/utils/resume.ts`, stage your changes and commit normally. The hook prints the staged résumé in a temporary directory and stages the PDF only if it changed. It runs for changes to the résumé data, social links, page, components, logos, global styles, CSS configuration or PDF renderer. Unrelated commits skip printing.

The hook preserves unstaged source edits and independent local changes to the PDF. A rendering error stops the commit. If you already use a custom pre-commit hook or `core.hooksPath`, add `node scripts/stage-resume.mjs` to your hook. Installation skips CI and Vercel.

`pnpm dev` and `pnpm build` leave the PDF untouched. Deployments serve the committed `public/resume/Shubhdeep_Chhabra.pdf`. To refresh the working copy manually, run `pnpm resume:pdf`. Printing works offline with the site's PostCSS configuration and locally installed Chrome. Set `CHROMIUM_PATH` to use a specific Chromium executable.
