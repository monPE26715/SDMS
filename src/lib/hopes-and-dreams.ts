import { OAuthProvider } from 'appwrite';
import { account } from './appwrite.client';

export const GoogleLogin = () => {
	return account.createOAuth2Session(
		OAuthProvider.Google,
		'http://localhost:5173',
		'http://localhost:5173',
		['email', 'profile']
	);
};
