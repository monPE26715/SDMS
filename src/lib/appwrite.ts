import {
	PUBLIC_APPWRITE_ENDPOINT,
	PUBLIC_APPWRITE_PROJECT,
	PUBLIC_SESSION_COOKIE
} from '$env/static/public';
import { Client, Account, TablesDB, Teams, Storage, ID, Query } from 'appwrite';
import { browser } from '$app/environment';

const getCookie = (name: string) => {
	if (!browser) return '';

	const map = Object.fromEntries(
		document.cookie
			.split(/; */)
			.filter(Boolean)
			.map((kv) => {
				const [k, ...rest] = kv.split('=');
				return [decodeURIComponent(k), decodeURIComponent(rest.join('='))];
			})
	);

	return map[name] ?? null;
};

const deleteCookie = (name: string) => {
    if (!browser) return;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

export const existence = getCookie(PUBLIC_SESSION_COOKIE);

export const client = new Client()
	.setEndpoint(PUBLIC_APPWRITE_ENDPOINT)
	.setProject(PUBLIC_APPWRITE_PROJECT)
	.setSession(getCookie(PUBLIC_SESSION_COOKIE));

export const account = new Account(client);

export const tablesDB = new TablesDB(client);

export const teams = new Teams(client);

export const storage = new Storage(client);

export async function updateSocial(contact: Record<string, string>) {
	const prefs = await account.getPrefs();

	prefs.phone = contact.Phone;
	prefs.line = contact.Line;
	prefs.facebook = contact.Facebook;
	prefs.instagram = contact.Instagram;

	await account.updatePrefs({ prefs });
}

export async function logout() {
	if (!browser) return;
	await account.deleteSession({ sessionId: 'current' });
	deleteCookie(PUBLIC_SESSION_COOKIE);
	window.location.replace(window.location.origin);
}

export async function deauthorize() {
	if (!browser) return;
	await account.deleteSessions();
	deleteCookie(PUBLIC_SESSION_COOKIE);
	window.location.replace(window.location.origin);
}

export async function resetProfilePicture(fileId: string) {
	if (!browser) return;
	try {
		await storage.deleteFile({
			bucketId: 'profiles',
			fileId
		});

		alert('Please sign in again to update your profile picture.');
	} catch {}
	window.location.reload();
}

export { ID, Query };
