// Print the same React page and Tailwind styles locally, without Next.js or a network connection.
import 'tsx/cjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import postcss from 'postcss';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import postcssConfig from '../postcss.config.js';

const require = createRequire(import.meta.url);
const { default: ResumePage, metadata } = require('../app/resume/page.tsx');
const OUT = fileURLToPath(new URL('../public/resume/Shubhdeep_Chhabra.pdf', import.meta.url));

function localFont(stylesheet) {
	const css = new URL(import.meta.resolve(stylesheet));
	return readFileSync(css, 'utf8').replace(/url\((\.\/files\/[^)]+)\)/g, (_, file) => {
		const data = readFileSync(new URL(file, css)).toString('base64');
		return `url(data:font/woff2;base64,${data})`;
	});
}

const from = 'app/globals.css';
const plugins = Object.entries(postcssConfig.plugins).map(([name, options]) => require(name)(options));
const { css } = await postcss(plugins).process(readFileSync(from, 'utf8'), { from });
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${metadata.title}</title>
<style>
${localFont('@fontsource-variable/dm-sans/wght.css')}
${localFont('@fontsource/dm-mono/400.css')}
:root { --font-dm-sans: 'DM Sans Variable'; --font-dm-mono: 'DM Mono'; }
${css}
</style></head><body><main id="main-content">${renderToStaticMarkup(createElement(ResumePage))}</main></body></html>`;

// Lives only in the PDF: the web page, markdown, JSON and JSON-LD never include it.
const PDF_ONLY = { phone: '+91-9116108753' };

// Ignore Chrome's timestamps when comparing, but always save the original PDF bytes.
function withoutDates(pdf) {
	return pdf.toString('latin1').replace(/^\/(?:CreationDate|ModDate) \(D:[^)]*\)/gm, '');
}

const browser = await chromium.launch(
	process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }
);

try {
	const page = await browser.newPage({ colorScheme: 'light', javaScriptEnabled: false });
	await page.emulateMedia({ media: 'print' });
	await page.route('**/*', (route) => {
		const { pathname } = new URL(route.request().url());
		if (pathname === '/resume') return route.fulfill({ contentType: 'text/html', body: html });
		if (/^\/resume\/logos\/[\w.-]+$/.test(pathname)) return route.fulfill({ path: `public${pathname}` });
		return route.abort();
	});
	await page.goto('https://okshubh.in/resume');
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
		console.log('Updated public/resume/Shubhdeep_Chhabra.pdf');
	}
} finally {
	await browser.close();
}
