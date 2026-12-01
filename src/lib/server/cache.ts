type CacheEntry<T> = {
	data: T;
	expires: number;
};

const store = new Map<string, CacheEntry<any>>();
const inFlight = new Map<string, Promise<any>>();

/**
 * Get data from memory cache if fresh, otherwise fetch, cache, and return.
 * Includes stampede protection (in-flight request deduplication).
 */
export async function getCachedOrFetch<T>(
	key: string,
	ttlMs: number,
	fetcher: () => Promise<T>
): Promise<T> {
	const now = Date.now();
	const existing = store.get(key);

	if (existing && existing.expires > now) {
		return existing.data as T;
	}

	// Check if a request for this key is already running
	const running = inFlight.get(key);
	if (running) {
		return running as Promise<T>;
	}

	const fetchPromise = (async () => {
		try {
			const data = await fetcher();
			store.set(key, { data, expires: Date.now() + ttlMs });
			return data;
		} finally {
			inFlight.delete(key);
		}
	})();

	inFlight.set(key, fetchPromise);
	return fetchPromise;
}

/**
 * Invalidate a specific cache key or all keys starting with a prefix.
 */
export function invalidateCache(prefix?: string): void {
	if (!prefix) {
		store.clear();
		return;
	}
	for (const key of store.keys()) {
		if (key.startsWith(prefix)) {
			store.delete(key);
		}
	}
}
