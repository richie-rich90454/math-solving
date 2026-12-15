type Listener = () => void;

/**
 * Trace position lives outside React so a pointer move only re-renders the
 * small readout that subscribes, never the whole graph page.
 */
let value: number | null = null;
let locked = false;
const listeners = new Set<Listener>();

function emit(): void {
    for (const listener of listeners) listener();
}

export const traceStore = {
    get(): number | null {
        return value;
    },
    isLocked(): boolean {
        return locked;
    },
    set(next: number | null): void {
        if (locked && next !== null) return;
        if (value === next) return;
        value = next;
        emit();
    },
    setLocked(next: boolean): void {
        locked = next;
    },
    subscribe(listener: Listener): () => void {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },
    reset(): void {
        locked = false;
        if (value === null) return;
        value = null;
        emit();
    },
};
