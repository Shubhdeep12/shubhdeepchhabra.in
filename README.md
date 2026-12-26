# Shubhdeep Chhabra Portfolio

https://okshubh.in/

## Résumé PDF

Edit `src/utils/resume.ts` for résumé content. While `pnpm dev` is running, saves to the résumé data, page, components, logos, social links or global styles refresh the PDF in `public/resume/`. Commit the updated PDF with your edits.

`pnpm build` also prints the freshly built page before deployment. Linux x64 builds use bundled Chromium. Other platforms use installed Chrome, or set `CHROMIUM_PATH` to a Chromium executable.

To print manually, run `pnpm resume:pdf` with the dev server running. Set `RESUME_URL` if the page is served somewhere other than `http://localhost:8080/resume`.
