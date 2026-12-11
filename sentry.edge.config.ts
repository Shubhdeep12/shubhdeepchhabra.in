import * as Sentry from '@sentry/nextjs';
import { sentryOptions } from './sentry.shared.config';

Sentry.init({
	...sentryOptions,
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN,
});
