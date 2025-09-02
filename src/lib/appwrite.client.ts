import { Client, Account } from 'appwrite';

const client = new Client()
    .setEndpoint('https://syd.cloud.appwrite.io/v1')
    .setProject('68482867002d7a88330b')

export const account = new Account(client);

export { ID } from 'appwrite'
