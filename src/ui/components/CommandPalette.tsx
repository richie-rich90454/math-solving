import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogBody, DialogSurface, Input } from "@fluentui/react-components";
import type { AppRoute } from "../routes.js";
import "../styles/command-palette.css";

export function CommandPalette({
    routes,
    onClose,
    onNavigate,
}: {
    routes: AppRoute[];
    onClose: () => void;
    onNavigate: (path: string) => void;
}): React.ReactElement {
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const listRef = useRef<HTMLUListElement>(null);

    const results = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return routes
            .filter(
                (route) => !needle || `${route.title} ${route.path}`.toLowerCase().includes(needle),
            )
            .slice(0, 8);
    }, [query, routes]);

    // Clamp so a stale index can never point past a shorter result list.
    const activeIndex = results.length === 0 ? -1 : Math.min(active, results.length - 1);

    useEffect(() => {
        const item = listRef.current?.children[activeIndex];
        if (item instanceof HTMLElement) item.scrollIntoView?.({ block: "nearest" });
    }, [activeIndex, results.length]);

    const choose = (route: AppRoute | undefined): void => {
        if (!route) return;
        onNavigate(route.path);
        onClose();
    };

    return (
        <Dialog open onOpenChange={(_, data) => !data.open && onClose()}>
            <DialogSurface aria-label="Command palette">
                <DialogBody>
                    <Input
                        autoFocus
                        value={query}
                        placeholder="Jump to a page"
                        onChange={(_, data) => {
                            setQuery(data.value);
                            setActive(0);
                        }}
                        onKeyDown={(event) => {
                            if (event.key === "ArrowDown") {
                                event.preventDefault();
                                setActive((index) =>
                                    Math.min(index + 1, Math.max(results.length - 1, 0)),
                                );
                            } else if (event.key === "ArrowUp") {
                                event.preventDefault();
                                setActive((index) => Math.max(index - 1, 0));
                            } else if (event.key === "Enter") {
                                event.preventDefault();
                                choose(results[activeIndex]);
                            }
                        }}
                    />
                    <ul
                        ref={listRef}
                        className="command-palette__list"
                        role="listbox"
                        aria-label="Pages"
                    >
                        {results.map((route, index) => (
                            <li
                                key={route.path}
                                role="option"
                                tabIndex={0}
                                aria-selected={index === activeIndex}
                                className={`command-palette__item ${index === activeIndex ? "command-palette__item--active" : ""}`}
                                onMouseEnter={() => setActive(index)}
                                onClick={() => choose(route)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter" || event.key === " ") {
                                        event.preventDefault();
                                        choose(route);
                                    }
                                }}
                            >
                                {route.icon}
                                <span>{route.title}</span>
                            </li>
                        ))}
                    </ul>
                    {results.length === 0 ? (
                        <p className="command-palette__empty">No matching page</p>
                    ) : null}
                </DialogBody>
            </DialogSurface>
        </Dialog>
    );
}
