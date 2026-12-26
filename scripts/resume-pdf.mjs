// pnpm build prints the freshly prerendered page. pnpm resume:pdf prints the dev server.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const built = process.argv.includes('--built');
const URL_TO_PRINT = new URL(
	built ? 'https://resume.local/resume' : (process.env.RESUME_URL ?? 'http://localhost:8080/resume')
);
const OUT = fileURLToPath(new URL('../public/resume/Shubhdeep_Chhabra.pdf', import.meta.url));

// Lives only in the PDF: the web page, markdown, JSON and JSON-LD never include it.
const PDF_ONLY = { phone: '+91-9116108753' };

// Ignore Chrome's timestamps when comparing, but always save the original PDF bytes.
function withoutDates(pdf) {
	return pdf.toString('latin1').replace(/^\/(?:CreationDate|ModDate) \(D:[^)]*\)/gm, '');
}

async function launchBrowser() {
	if (process.env.CHROMIUM_PATH) return chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
	if (process.platform === 'linux' && process.arch === 'x64') {
		const { default: headless } = await import('@sparticuz/chromium');
		return chromium.launch({ args: headless.args, executablePath: await headless.executablePath() });
	}
	return chromium.launch({ channel: 'chrome' });
}

const browser = await launchBrowser();

try {
	const page = await browser.newPage({ colorScheme: 'light' });
	await page.emulateMedia({ media: 'print' });
	if (built) {
		// Serve only the static print inputs from this build. No server, hydration or analytics.
		await page.route('**/*', (route) => {
			const { origin, pathname } = new URL(route.request().url());
			if (origin !== URL_TO_PRINT.origin || route.request().resourceType() === 'script') return route.abort();
			if (pathname === '/resume') return route.fulfill({ path: '.next/server/app/resume.html' });
			if (pathname.startsWith('/_next/static/')) return route.fulfill({ path: pathname.replace('/_next/', '.next/') });
			if (pathname.startsWith('/resume/logos/')) return route.fulfill({ path: `public${pathname}` });
			return route.abort();
		});
	}
	const response = await page.goto(URL_TO_PRINT.href);
	if (!response?.ok()) throw new Error(`Failed to load resume: ${response?.status()}`);
	await page.evaluate(async ({ phone }) => {
		const sheet = document.querySelector('.resume-sheet');
		const slot = sheet?.querySelector('[data-pdf-slot="phone"]');
		const value = slot?.querySelector('[data-pdf-value]');
		if (!value || !sheet.querySelector('.resume-role')) throw new Error('Incomplete resume page');
		value.textContent = phone;
		slot.hidden = false;
		await Promise.all(Array.from(sheet.querySelectorAll('img'), (image) => image.decode()));
		await document.fonts.ready;
		if (getComputedStyle(sheet).printColorAdjust !== 'exact' || [...document.fonts].some((f) => f.status === 'error')) {
			throw new Error('Resume print styles or fonts failed to load');
		}
	}, PDF_ONLY);
	const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
	if (existsSync(OUT) && withoutDates(readFileSync(OUT)) === withoutDates(pdf)) {
		console.log('Resume PDF is up to date');
	} else {
		writeFileSync(OUT, pdf);
		console.log(`Wrote ${OUT}`);
	}
} finally {
	await browser.close();
}
