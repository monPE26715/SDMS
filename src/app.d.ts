// See https://svelte.dev/docs/kit/types#app.d.ts

import type { Account, Models } from "node-appwrite";

// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			account: Account
			user: Models.User | null
			identity: Models.Identity | null
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
