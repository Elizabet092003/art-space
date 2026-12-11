import React, { useId } from 'react';

export const Icons = {
  search: (p) => (<svg viewBox="0 0 24 24" width={p.size || 22} height={p.size || 22} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20.5 20.5 16 16" /></svg>),
  bag: (p) => (<svg viewBox="0 0 24 24" width={p.size || 22} height={p.size || 22} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h16l-1.3 12H5.3L4 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>),
  user: (p) => (<svg viewBox="0 0 24 24" width={p.size || 22} height={p.size || 22} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4.5 20c1.8-3.8 4.3-5.6 7.5-5.6s5.7 1.8 7.5 5.6" /></svg>),
  arrow: (p) => (<svg viewBox="0 0 24 24" width={p.size || 18} height={p.size || 18} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15" /><path d="M13 6l6 6-6 6" /></svg>),
  cal: (p) => (<svg viewBox="0 0 24 24" width={p.size || 16} height={p.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><rect x="4" y="6" width="16" height="14" rx="1" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>),
  pin: (p) => (<svg viewBox="0 0 24 24" width={p.size || 16} height={p.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M12 21s6-5.5 6-10A6 6 0 0 0 6 11c0 4.5 6 10 6 10Z" /><circle cx="12" cy="11" r="2.2" /></svg>),
  ticket: (p) => (<svg viewBox="0 0 24 24" width={p.size || 22} height={p.size || 22} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"><path d="M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V8Z" /><path d="M12 9v6" /></svg>),
  globe: (p) => (<svg viewBox="0 0 24 24" width={p.size || 22} height={p.size || 22} fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="12" cy="12" r="8" /><path d="M4 12h16" /><path d="M12 4c3 3.5 3 12.5 0 16M12 4c-3 3.5-3 12.5 0 16" /></svg>),
  menu: (p) => (<svg viewBox="0 0 24 24" width={p.size || 22} height={p.size || 22} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>),
  close: (p) => (<svg viewBox="0 0 24 24" width={p.size || 18} height={p.size || 18} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>),
  trash: (p) => (<svg viewBox="0 0 24 24" width={p.size || 16} height={p.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></svg>),
  plus: (p) => (<svg viewBox="0 0 24 24" width={p.size || 14} height={p.size || 14} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>),
  minus: (p) => (<svg viewBox="0 0 24 24" width={p.size || 14} height={p.size || 14} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 12h14" /></svg>)
};

export function Logo() {
  return (
    <a className="logo" href="/" aria-label="ArtSpace — на главную">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <path d="M30 4c-9 1-16 7.5-18 16l-2 9 2.5-1c8.5-2 14.8-8.5 16.5-16.5L30 4Z" fill="#EDE7DA" />
        <path d="M9 29 27 10" stroke="#F2001B" strokeWidth="1.1" fill="none" />
      </svg>
      <span className="logo__text">ArtSpace</span>
    </a>
  );
}

export function Button({ variant, size, block, children, ...rest }) {
  const cls = ['btn', variant === 'ghost' && 'btn--ghost', variant === 'outline' && 'btn--outline', size === 'sm' && 'btn--sm', block && 'btn--block'].filter(Boolean).join(' ');
  return <button className={cls} {...rest}>{children}</button>;
}

export function Field({ label, error, hint, as, id, ...rest }) {
  const autoId = useId();
  const fieldId = id || 'field-' + autoId.replace(/:/g, '');
  const errorId = fieldId + '-error';
  const hintId = fieldId + '-hint';
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ');
  const Tag = as === 'textarea' ? 'textarea' : as === 'select' ? 'select' : 'input';
  const cls = 'field__' + (as === 'textarea' ? 'textarea' : as === 'select' ? 'select' : 'input');
  return (
    <div className={'field' + (error ? ' field--error' : '')}>
      {label && <label className="field__label" htmlFor={fieldId}>{label}</label>}
      <Tag
        id={fieldId}
        className={cls}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        {...rest}
      />
      {error && <span className="field__error" id={errorId} role="alert">{error}</span>}
      {hint && <span className="field__hint" id={hintId}>{hint}</span>}
    </div>
  );
}

export function StatusPill({ status }) {
  const map = { ACTIVE: ['ok', 'Оплачен'], CANCELLED: ['cancel', 'Отменён'], ARCHIVED: ['', 'Архив'], PUBLISHED: ['ok', 'Опубликовано'], DRAFT: ['', 'Черновик'] };
  const [mod, label] = map[status] || ['', status];
  return <span className={'pill' + (mod ? ' pill--' + mod : '')}>{label}</span>;
}

export function Loader({ rows = 3 }) {
  return (
    <div className="grid grid--3" aria-busy="true" aria-label="Загрузка">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="stack stack-8">
          <div className="skeleton" style={{ aspectRatio: '2 / 1' }} />
          <div className="skeleton" style={{ height: 18, width: '70%' }} />
          <div className="skeleton" style={{ height: 12, width: '50%' }} />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <div className="state__title">Не удалось загрузить</div>
      <p className="muted" style={{ margin: 0, maxWidth: 520 }}>{message}</p>
      {onRetry && <Button variant="ghost" size="sm" onClick={onRetry}>Повторить</Button>}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="state">
      <div className="state__title">{title}</div>
      {text && <p className="muted" style={{ margin: 0, maxWidth: 520 }}>{text}</p>}
      {action}
    </div>
  );
}

export const asset = (p) => (p && p.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + p : p);
export const money = (n) => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
export const dateRange = (a, b) => {
  const fmt = (d) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date(d));
  return fmt(a) + ' — ' + fmt(b);
};
export const dateTime = (d) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(d));
export const dateShort = (d) => new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(d));
