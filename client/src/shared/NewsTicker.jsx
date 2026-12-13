import { useNavigate } from 'react-router-dom';

export function NewsTicker({ items = [], onOpenEvent }) {
  const navigate = useNavigate();
  if (!items.length) return null;

  const stripLabel = items[0]?.stripLabel || 'LATEST UPDATES';

  const handleClick = (item) => {
    if (item.clickAction === 'Open event') {
      if (onOpenEvent) {
        onOpenEvent(item.linkedRecordId);
      } else {
        navigate('/news?tab=calendar');
      }
    } else if (item.clickAction === 'Open article' && item.linkedRecordId) {
      navigate(`/news/${item.linkedRecordId}`);
    } else if (item.clickAction === 'Open page' && item.linkedRecordId) {
      navigate(item.linkedRecordId);
    } else {
      navigate('/news');
    }
  };

  const renderItems = (prefix) =>
    items.map((item, i) => (
      <span key={`${prefix}-${item._id || i}`} className="inline-flex items-center shrink-0">
        <button
          type="button"
          onClick={() => handleClick(item)}
          className="inline-flex items-center gap-2 px-3 py-1 text-left text-sm hover:underline focus:outline-none focus:underline whitespace-nowrap"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            [{item.tag}]
          </span>
          <span className="text-[var(--text-primary)]">{item.message}</span>
        </button>
        <span aria-hidden="true" className="px-2 text-[var(--accent-soft)]">
          •
        </span>
      </span>
    ));

  return (
    <div
      aria-label="Latest JDWA News and Updates"
      className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="flex items-center overflow-hidden">
        <div className="shrink-0 inline-flex items-center gap-2 px-4 py-2 bg-[var(--badge-bg)] border-r border-[var(--border-subtle)] text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-strong)] animate-pulse" aria-hidden="true" />
          <span>{stripLabel}</span>
        </div>
        <div className="jdwa-ticker-viewport flex-1 overflow-hidden py-1.5">
          <div className="jdwa-ticker-track items-center">
            <div className="flex items-center shrink-0">{renderItems('a')}</div>
            <div className="flex items-center shrink-0" aria-hidden="true">
              {renderItems('b')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
