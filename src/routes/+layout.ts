import type { LayoutLoad } from './$types';
import { browser } from '$app/environment';
import { get, writable } from 'svelte/store';
import { existence, account, storage } from '$lib/appwrite';

const cache = writable<any>(null)

export const load: LayoutLoad = async ({ data }) => {
	if (browser && existence && !data.user) {
        const now = get(cache)
        if (now) return now

        try {
            data.user = await account.get();

            data = {
                ...data,
                roles: data.user.labels,
                color: data.user.prefs.color || 'Unknown',
                avatar: storage.getFileView({ bucketId: 'profiles', fileId: data.user.$id }),
                student: {
                    id: data.user.$id,
                    class: data.user.prefs.class || 'Missing Data',
                    number: data.user.prefs.number || 'Missing Data',
                    phone: data.user.prefs.phone,
                    line: data.user.prefs.line,
                    instagram: data.user.prefs.instagram,
                    facebook: data.user.prefs.facebook
                }
            };

            cache.set(data)
        } catch {}
    }

    return data
};
