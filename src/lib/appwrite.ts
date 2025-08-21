import { Client, Account } from 'appwrite';

export const client = new Client();

client
    .setEndpoint('https://syd.cloud.appwrite.io/v1')
    .setProject('68482867002d7a88330b'); // Replace with your project ID

export const account = new Account(client);
export { ID } from 'appwrite';
