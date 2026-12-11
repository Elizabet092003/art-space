import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { Button, EmptyState, ErrorState, Loader, StatusPill, dateTime, money } from '../ui.jsx';
import { useAuth } from '../auth.jsx';

const TABS = [
  { key: 'ACTIVE', label: 'Активные' },
  { key: 'CANCELLED', label: 'Отменённые' },
  { key: 'ARCHIVED', label: 'Архив' }
];

const TAB_KEYS = TABS.map((t) => t.key.toLowerCase());

export function Tickets() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => api.tickets(), []);
  const [params, setParams] = useSearchParams();
  const raw = (params.get('tab') || 'active').toLowerCase();
  const tab = TAB_KEYS.includes(raw) ? raw.toUpperCase() : 'ACTIVE';
  const setTab = (key) => {
    const next = new URLSearchParams(params);
    if (key === 'ACTIVE') next.delete('tab'); else next.set('tab', key.toLowerCase());
    setParams(next, { replace: true });
  };
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');

  const cancel = async (id) => {
    setBusy(id);
    setNotice('');
    try {
      await api.cancelTicket(id);
      setNotice('Билет отменён — деньги вернутся на карту оплаты в течение 3 дней');
      reload();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy('');
    }
  };

  const items = data?.items || [];
  const visible = items.filter((t) => t.status === tab);

  return (
    <section className="container" style={{ paddingTop: 40 }}>
      <div className="profile-nav">
        <Link to="/profile">Данные</Link>
        <Link to="/tickets" className="is-active">Билеты</Link>
        <Link to="/favorites">Избранное</Link>
      </div>

      <div className="row row--between" style={{ alignItems: 'flex-end', marginTop: 24 }}>
        <h1>Мои билеты</h1>
        <span className="dim" style={{ fontSize: 13 }}>{user?.email} · {items.filter((t) => t.status === 'ACTIVE').length} активных</span>
      </div>

      <div className="tabs" style={{ marginTop: 24 }}>
        {TABS.map((t) => (
          <button key={t.key} className={'tab' + (tab === t.key ? ' is-active' : '')} onClick={() => setTab(t.key)}
                  aria-pressed={tab === t.key}>
            {t.label} {items.filter((i) => i.status === t.key).length}
          </button>
        ))}
      </div>

      {notice && <div className="toast" role="status">{notice}</div>}

      <div style={{ marginTop: 24 }}>
        {loading && <Loader rows={1} />}
        {error && <ErrorState message={error.message} onRetry={reload} />}
        {!loading && !error && visible.length === 0 && (
          <EmptyState title="Здесь пока пусто" text="Билеты появятся после покупки — их можно выбрать в каталоге."
                      action={<Link to="/catalog" className="btn btn--ghost">В каталог</Link>} />
        )}
        {!loading && !error && visible.length > 0 && (
          <table className="table">
            <thead>
              <tr><th>Код</th><th>Выставка</th><th>Дата и время</th><th>Статус</th><th>Сумма</th><th /></tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.id}>
                  <td><span className="dim" style={{ fontSize: 12 }}>{t.code}</span></td>
                  <td>
                    <div className="table__title">{t.session.exhibition.title}</div>
                    <div className="card__sub">{t.session.exhibition.museum.title}</div>
                  </td>
                  <td>{dateTime(t.session.startsAt)}</td>
                  <td><StatusPill status={t.status} /></td>
                  <td>{money(t.total)}</td>
                  <td style={{ textAlign: 'right' }}>
                    {t.status === 'ACTIVE' && (
                      <Button size="sm" variant="ghost" disabled={busy === t.id} onClick={() => cancel(t.id)}>
                        {busy === t.id ? 'Отменяем…' : 'Отменить'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
