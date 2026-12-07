// Run against a production build or a deployment. Use CHROMIUM_PATH to override installed Chrome.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import matter from 'gray-matter';
import { chromium } from 'playwright-core';

const origin = new URL(process.argv[2] ?? 'http://localhost:3000').origin;
const canonical = 'https://okshubh.in';
const blogDirectory = new URL('../blog/', import.meta.url);
const posts = readdirSync(blogDirectory).filter((file) => file.endsWith('.mdx'));

async function get(path, accept = '*/*') {
	const response = await fetch(new URL(path, origin), {
		headers: { Accept: accept },
		signal: AbortSignal.timeout(15000),
	});
	assert.equal(response.status, 200, path);
	return response;
}

async function callTool(name) {
	const version = '2026-07-28';
	const response = await fetch(new URL('/api/mcp', origin), {
		method: 'POST',
		signal: AbortSignal.timeout(15000),
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json, text/event-stream',
			'MCP-Protocol-Version': version,
			'Mcp-Method': 'tools/call',
			'Mcp-Name': name,
		},
		body: JSON.stringify({
			jsonrpc: '2.0',
			id: 1,
			method: 'tools/call',
			params: {
				name,
				arguments: {},
				_meta: {
					'io.modelcontextprotocol/protocolVersion': version,
					'io.modelcontextprotocol/clientInfo': { name: 'portfolio-check', version: '1.0' },
					'io.modelcontextprotocol/clientCapabilities': {},
				},
			},
		}),
	});
	assert.equal(response.status, 200, name);
	const message = await response.json();
	assert.ok(message.result?.structuredContent, name);
	return message.result.structuredContent;
}

const browser = await chromium.launch(
	process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }
);
try {
	const page = await browser.newPage({ javaScriptEnabled: false });
	const robots = await (await get('/robots.txt')).text();
	assert.ok(robots.includes('User-agent: OAI-SearchBot') && robots.includes('Sitemap: ' + canonical + '/sitemap.xml'));
	const xml = await (await get('/sitemap.xml')).text();
	const urls = await page.evaluate(
		(xml) =>
			Array.from(
				new DOMParser().parseFromString(xml, 'application/xml').querySelectorAll('url > loc'),
				(loc) => loc.textContent
			),
		xml
	);
	const expectedPaths = [
		'/',
		'/resume',
		'/setup',
		'/writings',
		...posts.map((file) => '/writings/' + file.slice(0, -4)),
	];
	for (const path of expectedPaths) assert.ok(urls.includes(path === '/' ? canonical : canonical + path), path);
	for (const url of urls) {
		assert.equal(new URL(url).origin, canonical);
		const path = new URL(url).pathname;
		const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
		assert.equal(response.status(), 200, path);
		assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), url, path);
		if (path === '/') {
			assert.match(await page.title(), /Shubhdeep Chhabra.*Product Engineer/);
			const description = await page.locator('meta[name="description"]').getAttribute('content');
			for (const phrase of ['full-time', 'freelance', 'open source', 'sponsorship'])
				assert.ok(description.includes(phrase), phrase);
		}
		if (!path.startsWith('/writings/')) continue;
		const file = path.split('/').pop() + '.mdx';
		const faq = matter(readFileSync(new URL(file, blogDirectory), 'utf8')).data.faq ?? [];
		assert.ok(faq.length, 'Missing FAQ in ' + file);
		const entries = await page.locator('script[type="application/ld+json"]').allTextContents();
		const article = entries.map(JSON.parse).find((item) => item['@type'] === 'BlogPosting');
		assert.equal(article?.author?.['@id'], canonical + '/#person', path);
		assert.deepEqual(
			article.about?.map((topic) => topic.name) ?? [],
			faq.map((entry) => entry.question),
			path
		);
		const markdown = await get(path, 'text/markdown');
		assert.match(markdown.headers.get('content-type'), /text\/markdown/);
		const body = await markdown.text();
		for (const { question, answer } of faq) assert.ok(body.includes('### ' + question + '\n\n' + answer), question);
	}
	console.log(
		'Passed sitemap, canonicals, server-rendered article metadata and Markdown for ' + posts.length + ' posts.'
	);

	const contact = await callTool('get_contact_info');
	const profile = await callTool('get_profile');
	assert.equal(contact.email, 'chhabrashubhdeep@gmail.com');
	assert.equal(profile.email, contact.email);
	assert.ok(profile.contributions.length >= 2);
	const markdown = await (await get('/index.md')).text();
	for (const topic of [
		'Full-time opportunity',
		'Open-source contribution',
		'Freelance engineering',
		'Sponsorship and funding',
		'AI project collaboration',
	]) {
		const example = contact.collaboration.examples.find((example) => example.topic === topic);
		assert.ok(example?.subject && example.body, topic);
		assert.doesNotMatch(example.subject + example.body, /\[[^\]]+\]/);
		assert.ok(markdown.includes(example.subject) && markdown.includes(example.body), topic);
	}
	for (const proof of profile.contributions) assert.ok(markdown.includes(proof.url), proof.title);
	console.log('Passed public contact, contribution evidence and complete email examples in Markdown and MCP.');

	for (const width of [390, 1280]) {
		const ui = await browser.newPage({
			viewport: { width, height: 850 },
			reducedMotion: 'reduce',
			colorScheme: 'light',
		});
		const errors = [];
		ui.on('pageerror', (error) => errors.push(error.message));
		await ui.route('**/api/views/**', (route) => route.fulfill({ json: { total: 0 } }));
		await ui.goto(origin, { waitUntil: 'domcontentloaded' });
		assert.equal(await ui.locator('h1').innerText(), 'Shubhdeep Chhabra');
		assert.ok(await ui.locator('a[href="mailto:' + contact.email + '"]').isVisible());
		await ui.getByRole('link', { name: 'Resume', exact: true }).first().click();
		await ui.waitForURL('**/resume');
		await ui.goBack();
		await ui.getByRole('link', { name: 'Writings', exact: true }).first().click();
		await ui.waitForURL('**/writings');
		await ui.locator('main a[href^="/writings/"]').first().click();
		await ui.locator('article#post-content').waitFor();
		await ui.getByRole('switch').click();
		await ui.locator('[role="switch"][aria-checked="true"]').waitFor();
		await ui.getByRole('button', { name: 'Switch to dark theme' }).click();
		await ui.locator('html.dark').waitFor();
		assert.deepEqual(errors, [], 'Browser errors at width ' + width);
		await ui.close();
	}
	console.log('Passed mobile and desktop navigation, email link, reading mode and theme switching.');
} finally {
	await browser.close();
}
