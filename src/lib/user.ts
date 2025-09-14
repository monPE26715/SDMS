import { get, writable, type Writable } from 'svelte/store';
import { account, teams } from './appwrite';
import { browser } from '$app/environment';
import { OAuthProvider, type Models } from 'appwrite';

const user: Writable<Models.User | null> = writable(null);
const session: Writable<Models.Session | null> = writable(null);
const color: Writable<string | null> = writable(null);
const roles: Writable<Set<string> | null> = writable(null);
const student: Writable<Record<string, string> | null> = writable(null);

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

async function init() {
	if (!browser) return;

	try {
		const acc = await account.get();
		const ses = await account.getSession({ sessionId: 'current' });
		const col = acc.prefs.color || (await findColor());

		user.set(acc);
		session.set(ses);
		color.set(col);
		roles.set(new Set(acc.labels));
		student.set({
			id: acc.prefs.id || 'Missing Data',
			class: acc.prefs.class || 'Missing Data',
			number: acc.prefs.number || 'Missing Data'
		});

		console.log(`success: welcome back, ${acc.name}`);
	} catch (e) {
		console.error('error: unauthenticated');
	}
}

async function login() {
	if (!browser) return;

	account.createOAuth2Session({
		provider: OAuthProvider.Google,
		success: 'http://localhost:8080',
		failure: 'http://localhost:8080',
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
}

await init();

export { user, session, color, roles, student, login, logout };
