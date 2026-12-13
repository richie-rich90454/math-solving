export function BrandMark(): React.ReactElement {
    return (
        <div className="brand">
            <svg className="brand__mark" viewBox="0 0 64 64" role="img" aria-label="Solvara">
                <rect width="64" height="64" rx="16" fill="var(--colorBrandBackground)" />
                <path
                    d="M23 16v32M23 32h23"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="6"
                    strokeLinecap="round"
                />
                <circle cx="51" cy="32" r="4" fill="#ffffff" />
            </svg>
            <span className="brand__name">Solvara</span>
        </div>
    );
}
