import * as Sentry from '@sentry/nextjs';
import { sentryOptions, tunnelPath } from './sentry.shared.config';

Sentry.init({
	...sentryOptions,
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
	tunnel: { path: tunnelPath },
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
