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

async function callTool(name, args = {}) {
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
				arguments: args,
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
	assert.ok(message.result && !message.result.isError, name);
	return message.result.structuredContent ?? message.result.content[0].text;
}

const browser = await chromium.launch(
	process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }
);
try {
	const page = await browser.newPage({ javaScriptEnabled: false });
	const robots = await (await get('/robots.txt')).text();
	assert.ok(robots.includes('User-agent: OAI-SearchBot') && robots.includes('Sitemap: ' + canonical + '/sitemap.xml'));
	const pdf = await get('/resume/Shubhdeep_Chhabra.pdf');
	assert.match(pdf.headers.get('content-type') ?? '', /^application\/pdf\b/);
	assert.equal(Buffer.from(await pdf.arrayBuffer()).toString('ascii', 0, 5), '%PDF-');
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
	assert.deepEqual(urls.map((url) => new URL(url).pathname).sort(), expectedPaths.sort());
	const feed = await (await get('/feed.xml')).text();
	const feedLinks = await page.evaluate((xml) => {
		const doc = new DOMParser().parseFromString(xml, 'application/xml');
		return Array.from(doc.querySelectorAll('rss > channel > item > link'), (link) => link.textContent);
	}, feed);
	assert.deepEqual(feedLinks.sort(), urls.filter((url) => url.startsWith(canonical + '/writings/')).sort());
	const index = await (await get('/llms.txt')).text();
	const fullText = await (await get('/llms-full.txt')).text();
	for (const text of [index, fullText]) assert.ok(text.startsWith('# Shubhdeep Chhabra\n'));
	console.log('Passed RSS links and text file headings.');
	const pageNames = { '/writings': 'Writings', '/resume': 'Resume', '/setup': 'Desk' };
	for (const url of urls) {
		assert.equal(new URL(url).origin, canonical);
		const path = new URL(url).pathname;
		const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
		assert.equal(response.status(), 200, path);
		assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), url, path);
		if (pageNames[path]) assert.equal(await page.title(), pageNames[path] + ' - Shubhdeep Chhabra');
		if (!path.startsWith('/writings/')) continue;
		const file = path.split('/').pop() + '.mdx';
		const { data } = matter(readFileSync(new URL(file, blogDirectory), 'utf8'));
		const faq = data.faq ?? [];
		assert.equal(await page.title(), data.searchTitle ?? data.title, path);
		assert.equal(
			await page.locator('meta[name="description"]').getAttribute('content'),
			data.searchDescription ?? data.description,
			path
		);
		assert.ok(await page.locator('#post-content > p').first().isVisible(), 'Article body hidden on ' + path);
		const entries = await page.locator('script[type="application/ld+json"]').allTextContents();
		const article = entries.map(JSON.parse).find((item) => item['@type'] === 'BlogPosting');
		assert.equal(article?.author?.['@id'], canonical + '/#person', path);
		assert.deepEqual(article.mainEntity?.step.map((step) => step.text) ?? [], data.howToSteps ?? [], path);
		assert.deepEqual(
			article.about?.map((topic) => topic.name) ?? [],
			faq.map((entry) => entry.question),
			path
		);
		assert.equal(await page.locator('#post-content #frequently-asked-questions').count(), 0, path);
		if (file === 'not-all-evals-are-equal.mdx') {
			const headings = await page.locator('#post-content h2').allTextContents();
			assert.deepEqual(headings.slice(0, 2), ['Intro', 'Your first eval in an afternoon']);
		}
		const markdown = await get(path, 'text/markdown');
		assert.match(markdown.headers.get('content-type'), /text\/markdown/);
		assert.ok(markdown.headers.get('link')?.includes('<' + url + '>; rel="canonical"'), path);
		const body = await markdown.text();
		const slug = file.slice(0, -4);
		assert.equal(await callTool('get_writing', { slug }), body, path);
		assert.ok(fullText.includes(body), path);
		for (const { question, answer } of faq)
			assert.equal(body.split('### ' + question + '\n\n' + answer).length, 2, question);
	}
	console.log(
		'Passed sitemap, canonicals, article metadata, Markdown, llms-full.txt and MCP for ' + posts.length + ' posts.'
	);

	const sample = posts.find((file) => {
		const { data } = matter(readFileSync(new URL(file, blogDirectory), 'utf8'));
		return data.faq?.length && data.keywords?.length;
	});
	if (sample) {
		const { data } = matter(readFileSync(new URL(sample, blogDirectory), 'utf8'));
		for (const query of [data.faq[0].question, data.keywords[0]]) {
			const results = await callTool('list_writings', { query });
			assert.ok(
				results.writings.some(({ slug }) => slug + '.mdx' === sample),
				query
			);
		}
	}
	const contact = await callTool('get_contact_info');
	const profile = await callTool('get_profile');
	assert.equal(contact.email, 'chhabrashubhdeep@gmail.com');
	assert.equal(profile.email, contact.email);
	assert.ok(profile.contributions.length >= 2);
	const markdown = await (await get('/index.md')).text();
	for (const { subject, body } of contact.collaboration.examples) {
		assert.ok(subject && body && markdown.includes(subject) && markdown.includes(body), subject);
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
