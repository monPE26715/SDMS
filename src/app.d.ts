import type { Models } from 'node-appwrite';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			user: Models.User;
			roles: string[];
			color: string;
			avatar: string;
			student: {
				id: string;
				class: string;
				number: string;
				phone: string;
				line: string;
				instagram: string;
				facebook: string;
			};
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
