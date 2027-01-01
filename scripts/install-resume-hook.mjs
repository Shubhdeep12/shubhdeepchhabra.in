import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

if (process.env.CI || process.env.VERCEL || !existsSync('.git')) process.exit(0);

// Don't divert other tools' hooks or write into a shared hooks directory.
if (spawnSync('git', ['config', '--get', 'core.hooksPath']).status !== 1) {
	console.warn('Custom Git hooks path detected. Add "node scripts/stage-resume.mjs" to your pre-commit hook.');
	process.exit(0);
}

const hook = execFileSync('git', ['rev-parse', '--git-path', 'hooks/pre-commit'], { encoding: 'utf8' }).trim();
const script = `#!/bin/sh
# Skip on branches that predate the resume hook.
test -f scripts/stage-resume.mjs || exit 0
exec node scripts/stage-resume.mjs
`;
if (existsSync(hook)) {
	if (readFileSync(hook, 'utf8') !== script) {
		console.warn('Existing pre-commit hook preserved. Add "node scripts/stage-resume.mjs" to it.');
	}
} else {
	mkdirSync(dirname(hook), { recursive: true });
	writeFileSync(hook, script, { flag: 'wx', mode: 0o755 });
}
