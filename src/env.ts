import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_APPWRITE_ENDPOINT: { public: true, static: true },
	PUBLIC_APPWRITE_PROJECT_ID: { public: true, static: true },
	PUBLIC_APPWRITE_DATABASE_ID: {
		public: true,
		static: true,
		schema: (value) => value || 'unified'
	},
	PUBLIC_SESSION_COOKIE: { public: true, static: true },
	ADMIN_KEY: { static: true },
	SDMS_PRESENTATION: { static: true, schema: (value) => value || 'false' }
});
