// Keep the v10 privacy settings across browser, Node.js, and Edge events.
const sensitiveHeaderFragments = ['forwarded', '-ip', 'remote-', 'via', '-user'];
export const tunnelPath = '/monitoring';

export const sentryOptions = {
	tracesSampleRate: 1,
	dataCollection: {
		userInfo: false,
		cookies: false,
		httpBodies: [],
		httpHeaders: {
			request: { deny: sensitiveHeaderFragments },
			response: { deny: sensitiveHeaderFragments },
		},
		urlQueryParams: { deny: sensitiveHeaderFragments },
		genAI: { inputs: false, outputs: false },
		databaseQueryData: false,
		graphQL: { document: false, variables: false },
	},
};
