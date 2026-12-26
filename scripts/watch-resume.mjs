import { spawn } from 'node:child_process';
import { watch } from 'node:fs';

process.on('SIGINT', () => process.exit(0));

// Editors can replace files on save. Watch their directories and coalesce bursts,
// including changes that arrive while Next is still compiling the previous edit.
let timer;
let running = false;
let pending = false;

function refresh() {
	if (running) {
		pending = true;
		return;
	}
	running = true;
	const print = spawn(process.execPath, ['scripts/resume-pdf.mjs'], { stdio: 'inherit' });
	print.on('exit', () => {
		running = false;
		if (pending) {
			pending = false;
			refresh();
		}
	});
}

function schedule() {
	clearTimeout(timer);
	timer = setTimeout(refresh, 800);
}

for (const dir of ['app/resume', 'src/components/resume', 'public/resume/logos']) {
	watch(dir, schedule);
}
for (const [dir, file] of [
	['src/utils', 'resume.ts'],
	['src/lib', 'social.ts'],
	['app', 'globals.css'],
]) {
	watch(dir, (_, name) => {
		if (name === file) schedule();
	});
}
