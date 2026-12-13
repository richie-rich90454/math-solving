import { useCallback, useEffect, useMemo, useState } from "react";
import { HistoryStore, type HistoryEntry } from "../../storage/HistoryStore.js";
import { getAppDb } from "../../storage/appDb.js";

export function useHistory(): {
    entries: HistoryEntry[];
    error: string;
    add: (expression: string, resultLatex: string) => void;
    remove: (id: string) => void;
    clear: () => void;
} {
    const store = useMemo(() => new HistoryStore(getAppDb()), []);
    const [entries, setEntries] = useState<HistoryEntry[]>([]);
    const [error, setError] = useState("");

    const refresh = useCallback(() => {
        store
            .list()
            .then((list) => {
                setEntries(list);
                setError("");
            })
            .catch(() => setError("History is unavailable in this browser."));
    }, [store]);

    useEffect(refresh, [refresh]);

    const add = useCallback(
        (expression: string, resultLatex: string) => {
            store
                .add(expression, resultLatex)
                .then(refresh)
                .catch(() => setError("Could not save to history."));
        },
        [store, refresh],
    );

    const remove = useCallback(
        (id: string) => {
            store
                .remove(id)
                .then(refresh)
                .catch(() => setError("Could not remove the entry."));
        },
        [store, refresh],
    );

    const clear = useCallback(() => {
        store
            .clear()
            .then(refresh)
            .catch(() => setError("Could not clear history."));
    }, [store, refresh]);

    return { entries, error, add, remove, clear };
}
