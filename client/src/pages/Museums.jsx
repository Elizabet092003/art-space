import React from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { asset, EmptyState, ErrorState, Loader } from '../ui.jsx';

export function Museums() {
  const { data, loading, error, reload } = useFetch(() => api.museums(), []);

  return (
    <section className="container" style={{ paddingTop: 40 }}>
      <span className="caption caption--accent">Музеи-партнёры</span>
      <h1 style={{ marginTop: 8 }}>Музеи</h1>
      <p className="muted" style={{ maxWidth: 640, marginTop: 12 }}>Шесть площадок, расписание которых мы ведём сами, — билеты продаются напрямую, без наценки посредников.</p>

      <div style={{ marginTop: 32 }}>
        {loading && <Loader rows={3} />}
        {error && <ErrorState message={error.message} onRetry={reload} />}
        {!loading && !error && data && data.items.length === 0 && <EmptyState title="Музеи не найдены" />}
        {!loading && !error && data && data.items.length > 0 && (
          <div className="grid grid--3">
            {data.items.map((m) => (
              <Link key={m.id} to={'/catalog?museum=' + m.id} className="card">
                <div className="card__media"><img src={asset(m.image)} alt="" loading="lazy" /></div>
                <span className="card__title">{m.title}</span>
                <span className="card__meta">{m.city} · {m.address}</span>
                <span className="card__sub">{m.exhibitionsCount} выставки</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
