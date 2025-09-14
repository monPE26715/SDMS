import { writable, type Writable } from 'svelte/store';
import { account, storage, teams } from './appwrite';
import { browser } from '$app/environment';
import { OAuthProvider, Permission, Role, type Models } from 'appwrite';

const user: Writable<Models.User | null> = writable(null);
const session: Writable<Models.Session | null> = writable(null);
const color: Writable<string | null> = writable(null);
const roles: Writable<Set<string> | null> = writable(null);
const student: Writable<Record<string, string> | null> = writable(null);
const profile: Writable<string | null> = writable(null);

async function findColor() {
	const COLORS = new Set(['red', 'blue', 'green', 'yellow', 'purple', 'pink']);
	const { teams: tt } = await teams.list();

	const matches = tt.filter((t) => COLORS.has(t.name));

	if (!matches) return null;

	const color = matches[0].name;

	await account.updatePrefs({ prefs: { color } });
	user.set(await account.get());

	return color;
}

async function getProfilePicture(acc: Models.User, ses: Models.Session) {
	const id = acc.email.slice(0, 5);

	try {
		await storage.getFile({
			bucketId: 'profiles',
			fileId: id
		});
	} catch {
		const token = ses.providerAccessToken;

		const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
			headers: { Authorization: `Bearer ${token}` }
		});
		const j = await r.json();

		const pic = await fetch(j.picture);

		if (!pic.ok) return null;

		const blob = await pic.blob();
		const file = new File([blob], 'profile.jpg', { type: blob.type });

		await storage.createFile({
			bucketId: 'profiles',
			fileId: id,
			file,
			permissions: [Permission.read(Role.user(acc.$id)), Permission.update(Role.user(acc.$id))]
		});
	}

	return storage.getFileView({
		bucketId: 'profiles',
		fileId: id
	});
}

async function updateSocial(contact: Record<string, string>) {
	const prefs = await account.getPrefs();

	prefs.phone = contact.Phone;
	prefs.line = contact.Line;
	prefs.facebook = contact.Facebook;
	prefs.instagram = contact.Instagram;

	await account.updatePrefs({ prefs });
}

async function init() {
	if (!browser) return;

	try {
		const acc = await account.get();
		const ses = await account.getSession({ sessionId: 'current' });
		const col = acc.prefs.color || (await findColor());
		const pfp = await getProfilePicture(acc, ses);

		user.set(acc);
		session.set(ses);
		color.set(col);
		roles.set(new Set(acc.labels));
		student.set({
			id: acc.email.slice(0, 5),
			class: acc.prefs.class || 'Missing Data',
			number: acc.prefs.number || 'Missing Data',
			phone: acc.prefs.phone,
			line: acc.prefs.line,
			instagram: acc.prefs.instagram,
			facebook: acc.prefs.facebook
		});
		profile.set(pfp);

		console.log(`success: welcome back, ${acc.name}`);
	} catch (e) {
		console.error('error: unauthenticated');
	}
}

async function login() {
	if (!browser) return;

	account.createOAuth2Session({
		provider: OAuthProvider.Google,
		success: new URL(window.location.href).origin,
		failure: new URL(window.location.href).origin,
		scopes: ['email', 'profile']
	});

	await init();
}

async function logout() {
	if (!browser) return;

	await account.deleteSession({ sessionId: 'current' });

	user.set(null);
	session.set(null);
	color.set(null);
	roles.set(null);
	student.set(null);
	profile.set(null);
}

async function deauthorize() {
	if (!browser) return;

	await account.deleteSessions();

	user.set(null);
	session.set(null);
	color.set(null);
	roles.set(null);
	student.set(null);
	profile.set(null);
}

await init();

export { user, session, color, roles, student, profile, login, logout, deauthorize, updateSocial };
