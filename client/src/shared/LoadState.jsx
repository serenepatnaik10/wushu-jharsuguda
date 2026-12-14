export function LoadState({
  loading = false,
  error = null,
  retry,
  loadingMessage = 'Loading…',
  errorMessage,
  className = 'max-w-7xl mx-auto px-4 py-16 text-sm text-[var(--text-muted)]'
}) {
  if (loading) {
    return (
      <div role="status" aria-live="polite" className={className}>
        {loadingMessage}
      </div>
    );
  }

  if (!error) return null;

  const detail = typeof error === 'string' ? error : error?.message;
  const message =
    errorMessage ||
    (detail && detail !== 'Failed to fetch'
      ? detail
      : 'Unable to load this content. The server may be unavailable — please try again.');

  return (
    <div role="alert" className={`${className} flex flex-col items-start gap-3`}>
      <p className="text-base font-semibold text-[var(--text-primary)]">{message}</p>
      {typeof retry === 'function' && (
        <button
          type="button"
          onClick={() => retry()}
          className="jdwa-btn-primary px-4 py-2 rounded-lg text-sm"
        >
          Try again
        </button>
      )}
    </div>
  );
}
