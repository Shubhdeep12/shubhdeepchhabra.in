import * as Sentry from '@sentry/nextjs';
import { sentryOptions, tunnelPath } from './sentry.shared.config';

Sentry.init({
	...sentryOptions,
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN,
	integrations: [
		Sentry.prismaIntegration(),
		Sentry.httpIntegration(),
		Sentry.serveTunnelIntegration({ path: tunnelPath }),
	],
	spotlight: process.env.NODE_ENV === 'development',
});
