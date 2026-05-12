import { IndexedDBManager } from "./IndexedDBManager.js";
import type { PracticeSession } from "../types/index.js";

export class PracticeStore {
    #db: IndexedDBManager;

    constructor(db: IndexedDBManager) {
        this.#db = db;
    }

    async save(session: PracticeSession): Promise<void> {
        await this.#db.put("sessions", session);
    }

    async getAll(): Promise<PracticeSession[]> {
        return this.#db.getAll<PracticeSession>("sessions");
    }
}
