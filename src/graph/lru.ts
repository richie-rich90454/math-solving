/**
 * Minimal bounded LRU cache: a Map keeps insertion order, so re-inserting a hit
 * moves it to the end and the first key is always the least recently used.
 */
export class LruCache<K, V> {
    private readonly entries = new Map<K, V>();

    constructor(private readonly limit: number) {}

    get(key: K): V | undefined {
        if (!this.entries.has(key)) return undefined;
        const value = this.entries.get(key) as V;
        this.entries.delete(key);
        this.entries.set(key, value);
        return value;
    }

    set(key: K, value: V): void {
        this.entries.delete(key);
        this.entries.set(key, value);
        while (this.entries.size > this.limit) {
            const oldest = this.entries.keys().next().value;
            if (oldest === undefined) break;
            this.entries.delete(oldest);
        }
    }

    get size(): number {
        return this.entries.size;
    }

    clear(): void {
        this.entries.clear();
    }
}
