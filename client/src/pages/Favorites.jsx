import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../cart.jsx';
import { useFetch } from '../useFetch.js';
import { api } from '../api.js';
import { asset, EmptyState, Loader, dateRange } from '../ui.jsx';

export function Favorites() {
  const { favorites } = useCart();
  const all = useFetch(() => api.exhibitions({ pageSize: 48 }), []);
  const items = (all.data?.items || []).filter((e) => favorites.includes(e.id));

  return (
    <section className="container" style={{ paddingTop: 40 }}>
      <div className="profile-nav">
        <Link to="/profile">Данные</Link>
        <Link to="/tickets">Билеты</Link>
        <Link to="/favorites" className="is-active">Избранное</Link>
      </div>
      <h1 style={{ marginTop: 24 }}>Избранное</h1>
      <div style={{ marginTop: 24 }}>
        {all.loading && <Loader rows={2} />}
        {!all.loading && items.length === 0 && (
          <EmptyState title="Пока ничего нет" text="Нажмите «В избранное» на странице выставки."
                      action={<Link to="/catalog" className="btn btn--ghost">В каталог</Link>} />
        )}
        {items.length > 0 && (
          <div className="grid grid--3">
            {items.map((e) => (
              <Link key={e.id} to={'/exhibitions/' + e.id} className="card">
                <div className="card__media"><img src={asset(e.image)} alt="" /></div>
                <span className="card__title">{e.title}</span>
                <span className="card__meta">{e.museum.title} · {dateRange(e.startDate, e.endDate)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
