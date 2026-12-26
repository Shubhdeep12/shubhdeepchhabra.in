# Shubhdeep Chhabra Portfolio

https://okshubh.in/

## Homepage effect

`HOME_EFFECT` selects one effect at build time. The default is `window`. Set `HOME_EFFECT=none` for a plain homepage. Restart the dev server after changing the setting locally, or rebuild to roll it out.

Keep each variant in its own folder under `src/components/home/effects/` and register it in `app/page.tsx`. The site theme and paper reading mode are independent of this choice.

## Résumé PDF

Edit `src/utils/resume.ts` for résumé content. While `pnpm dev` is running, saves to the résumé data, page, components, logos, social links or global styles refresh the PDF in `public/resume/`. Commit the updated PDF with your edits.

`pnpm build` also prints the freshly built page before deployment. Linux x64 builds use bundled Chromium. Other platforms use installed Chrome, or set `CHROMIUM_PATH` to a Chromium executable.

To print manually, run `pnpm resume:pdf` with the dev server running. Set `RESUME_URL` if the page is served somewhere other than `http://localhost:8080/resume`.
