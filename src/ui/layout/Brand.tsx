import { Text } from "@fluentui/react-components";

const TICKS = [30, 60, 120, 150, 210, 240, 300, 330];
const MAJOR_TICKS = [0, 90, 180, 270];

export function BrandMark(): React.ReactElement {
    return (
        <div className="brand">
            <svg className="brand__mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="brand-bg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="var(--colorBrandBackgroundHover)" />
                        <stop offset="0.55" stopColor="var(--colorBrandBackground)" />
                        <stop offset="1" stopColor="var(--colorBrandBackgroundPressed)" />
                    </linearGradient>
                    <radialGradient id="brand-glow" cx="0.5" cy="0.22" r="0.8">
                        <stop
                            offset="0"
                            stopColor="var(--colorNeutralForegroundOnBrand)"
                            stopOpacity="0.26"
                        />
                        <stop
                            offset="1"
                            stopColor="var(--colorNeutralForegroundOnBrand)"
                            stopOpacity="0"
                        />
                    </radialGradient>
                    <linearGradient id="brand-rim" x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="0"
                            stopColor="var(--colorNeutralForegroundOnBrand)"
                            stopOpacity="0.5"
                        />
                        <stop
                            offset="0.5"
                            stopColor="var(--colorNeutralForegroundOnBrand)"
                            stopOpacity="0.1"
                        />
                        <stop
                            offset="1"
                            stopColor="var(--colorNeutralForegroundOnBrand)"
                            stopOpacity="0.28"
                        />
                    </linearGradient>
                </defs>

                <rect width="64" height="64" rx="15" fill="url(#brand-bg)" />
                <rect width="64" height="64" rx="15" fill="url(#brand-glow)" />

                <circle
                    cx="32"
                    cy="32"
                    r="23"
                    fill="none"
                    stroke="var(--colorNeutralForegroundOnBrand)"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                />
                <circle
                    cx="32"
                    cy="32"
                    r="18.5"
                    fill="none"
                    stroke="var(--colorNeutralForegroundOnBrand)"
                    strokeOpacity="0.1"
                    strokeWidth="1"
                />

                <g stroke="var(--colorNeutralForegroundOnBrand)" strokeLinecap="round">
                    <g strokeOpacity="0.32" strokeWidth="1">
                        {TICKS.map((angle) => (
                            <line
                                key={angle}
                                x1="32"
                                y1="9"
                                x2="32"
                                y2="12"
                                transform={`rotate(${angle} 32 32)`}
                            />
                        ))}
                    </g>
                    <g strokeOpacity="0.45" strokeWidth="1.2">
                        {MAJOR_TICKS.map((angle) => (
                            <line
                                key={angle}
                                x1="32"
                                y1="9"
                                x2="32"
                                y2="13.5"
                                transform={`rotate(${angle} 32 32)`}
                            />
                        ))}
                    </g>
                </g>

                <g
                    fill="none"
                    stroke="var(--colorNeutralForegroundOnBrand)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M23 16v32" />
                    <path d="M23 32l14-13" />
                    <path d="M23 32l14 13" />
                </g>

                <circle cx="40" cy="16.5" r="3.2" fill="var(--colorNeutralForegroundOnBrand)" />
                <circle cx="40" cy="47.5" r="3.2" fill="var(--colorNeutralForegroundOnBrand)" />
                <circle cx="23" cy="32" r="2" fill="var(--colorNeutralForegroundOnBrand)" />

                <rect
                    x="1"
                    y="1"
                    width="62"
                    height="62"
                    rx="14"
                    fill="none"
                    stroke="url(#brand-rim)"
                    strokeWidth="1.2"
                />
            </svg>
            <Text className="brand__name">Kalveriel</Text>
        </div>
    );
}
