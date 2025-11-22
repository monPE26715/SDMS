import type { Client, Models } from 'node-appwrite';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			client: Client;
			user: Models.User;
			color: string;
			roles: Set;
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
