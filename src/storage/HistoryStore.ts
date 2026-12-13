import { IndexedDBManager } from "./IndexedDBManager.js";

export interface HistoryEntry {
    id: string;
    expression: string;
    resultLatex: string;
    createdAt: number;
}

export class HistoryStore {
    #db: IndexedDBManager;
    #limit = 50;

    constructor(db: IndexedDBManager) {
        this.#db = db;
    }

    async list(): Promise<HistoryEntry[]> {
        const all = await this.#db.getAll<HistoryEntry>("history");
        return all.sort((a, b) => b.createdAt - a.createdAt);
    }

    async add(expression: string, resultLatex: string): Promise<HistoryEntry> {
        const entry: HistoryEntry = {
            id: `history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            expression,
            resultLatex,
            createdAt: Date.now(),
        };
        await this.#db.put("history", entry);
        const all = await this.list();
        for (const old of all.slice(this.#limit)) await this.#db.delete("history", old.id);
        return entry;
    }

    async remove(id: string): Promise<void> {
        await this.#db.delete("history", id);
    }

    async clear(): Promise<void> {
        await this.#db.clear("history");
    }
}
