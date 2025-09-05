import { OAuthProvider } from 'appwrite';
import { account, tablesDB } from './appwrite.client';

export const GoogleLogin = () => {
	return account.createOAuth2Session(
		OAuthProvider.Google,
		'http://localhost:5173',
		'http://localhost:5173',
		['email', 'profile']
	);
};

export const getAllMatches = async () => {
	return tablesDB.listRows({
		databaseId: '68b6fcb40000866ffee7',
		tableId: 'matches'
	})
}