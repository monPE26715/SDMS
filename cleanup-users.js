import { Client, Users, Query } from 'node-appwrite';
import 'dotenv/config';

/*

This is for deleting all users with no "admin" label.
do "bun cleanup-users.js" to run this script. 

*/

const client = new Client()
	.setEndpoint(process.env.PUBLIC_APPWRITE_ENDPOINT)
	.setProject(process.env.PUBLIC_APPWRITE_PROJECT)
	.setKey(process.env.CLEANUP_ADMIN_KEY);

const users = new Users(client);

console.log('Cleanup script connected.');

const allUsers = [];
let offset = 0;
const limit = 100;

while (true) {
	const result = await users.list({
		queries: [
			Query.limit(limit),
			Query.offset(offset)
		]
	});

	allUsers.push(...result.users);

	console.log(`Loaded ${allUsers.length} / ${result.total} users`);

	if (allUsers.length >= result.total) {
		break;
	}

	offset += limit;
}

console.log(`Found ${allUsers.length} users`);

const usersToDelete = [];

for (const user of allUsers) {
	if (user.labels?.includes('admin')) {
		console.log('KEEP  ', user.email);
	} else {
		console.log('DELETE', user.email);
		usersToDelete.push(user);
	}
}

console.log(`\nWould delete ${usersToDelete.length} users.`);


for (const user of usersToDelete) {
	await users.delete({
		userId: user.$id
	});

	console.log(`Deleted: ${user.email}`);
}
