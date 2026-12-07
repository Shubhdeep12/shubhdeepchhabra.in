import { textResponse } from '@/lib/agent-content';
import { resumeToMarkdown, SITE_URL } from '@/src/utils/resume';

export const dynamic = 'force-static';

export function GET() {
	return textResponse(resumeToMarkdown(), { canonical: `${SITE_URL}/resume` });
}
