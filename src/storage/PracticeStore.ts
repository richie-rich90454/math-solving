import type { StorageBackend } from "./IndexedDBManager.js";
import type { PracticeSession } from "../types/index.js";

const SESSION_LIMIT = 500;

export class PracticeStore {
    #db: StorageBackend;

    constructor(db: StorageBackend) {
        this.#db = db;
    }

    async save(session: PracticeSession): Promise<void> {
        await this.#db.put("sessions", session);
        // shortcut: trims by scanning every session after each save; switch to an
        // indexed range delete if the session count ever grows past a few thousand.
        const all = await this.#db.getAll<PracticeSession>("sessions");
        if (all.length <= SESSION_LIMIT) return;
        const oldest = all
            .sort((a, b) => (Number(a.date) || 0) - (Number(b.date) || 0))
            .slice(0, all.length - SESSION_LIMIT);
        for (const entry of oldest) await this.#db.delete("sessions", entry.id);
    }

    async getAll(): Promise<PracticeSession[]> {
        return this.#db.getAll<PracticeSession>("sessions");
    }
}
