import { useCallback, useEffect, useMemo, useState } from "react";
import { HistoryStore, type HistoryEntry } from "../../storage/HistoryStore.js";
import { getAppDb } from "../../storage/appDb.js";
import { useI18n } from "../../i18n/I18nProvider.js";

export function useHistory(): {
    entries: HistoryEntry[];
    error: string;
    add: (expression: string, resultLatex: string) => void;
    remove: (id: string) => void;
    clear: () => void;
} {
    const { t } = useI18n();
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
            .catch(() => setError(t("solve.historyUnavailable")));
    }, [store, t]);

    useEffect(refresh, [refresh]);

    const add = useCallback(
        (expression: string, resultLatex: string) => {
            store
                .add(expression, resultLatex)
                .then(refresh)
                .catch(() => setError(t("solve.historySaveFailed")));
        },
        [store, refresh, t],
    );

    const remove = useCallback(
        (id: string) => {
            store
                .remove(id)
                .then(refresh)
                .catch(() => setError(t("solve.historyRemoveFailed")));
        },
        [store, refresh, t],
    );

    const clear = useCallback(() => {
        store
            .clear()
            .then(refresh)
            .catch(() => setError(t("solve.historyClearFailed")));
    }, [store, refresh, t]);

    return { entries, error, add, remove, clear };
}
