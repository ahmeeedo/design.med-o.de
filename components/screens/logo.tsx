/** The mark of the made-up company in the examples: a sail on a tile in the brand color. Put your own logo here. */
export function Logo({ hasName = true }: { hasName?: boolean }) {
  return (
    <span className="medo-text-heading-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--medo-space-2)' }}>
      <svg
        viewBox="0 0 32 32"
        role={hasName ? undefined : 'img'}
        aria-label={hasName ? undefined : 'Harbor'}
        aria-hidden={hasName || undefined}
        style={{ inlineSize: 'var(--medo-size-control-sm)', blockSize: 'var(--medo-size-control-sm)', flex: 'none' }}
      >
        <rect width="32" height="32" rx="9" fill="var(--medo-color-action-primary)" />
        <g fill="var(--medo-color-text-on-action)">
          <path d="M15 6.5v13H7.5C11 16 13.7 11.8 15 6.500Z" />
          <path d="M17 10.500c3.6 1.9 6.2 5 7.5 9H17v-9Z" opacity=".7" />
          <path d="M7 22h18c-1.2 2.5-3.2 3.7-6 3.700h-6c-2.8 0-4.8-1.2-6-3.700Z" />
        </g>
      </svg>
      {hasName && 'Harbor'}
    </span>
  );
}
