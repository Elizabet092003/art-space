import React from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { asset, Button, ErrorState, Icons, Loader, dateRange, money } from '../ui.jsx';

export function Home() {
  const { data, loading, error, reload } = useFetch(() => api.exhibitions({ pageSize: 3, sort: 'date' }), []);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <span className="caption caption--accent">Галерея · музеи · выставки</span>
            <h1 style={{ marginTop: 16 }}>Искусство без границ: смотрите, выбирайте, владейте</h1>
            <p className="muted" style={{ maxWidth: 480, marginTop: 20 }}>
              Находите выставки и произведения, покупайте билеты онлайн и храните их в одном профиле — от классики до современных течений.
            </p>
            <div className="row" style={{ marginTop: 32, flexWrap: 'wrap' }}>
              <Link to="/catalog" className="btn">Смотреть выставки</Link>
              <Link to="/catalog?sort=date" className="btn btn--ghost" style={{ display: 'inline-flex', alignItems: 'center' }}>Афиша на неделю</Link>
            </div>
            <p className="dim" style={{ fontSize: 12, marginTop: 32 }}>12 выставок · 5 музеев · февраль 2026</p>
          </div>
          <div className="hero__media"><img src={asset("/img/hero.jpg")} alt="Экспозиция ArtSpace" /></div>
        </div>
      </section>

      <section className="container" style={{ marginTop: 72 }}>
        <div className="row row--between" style={{ alignItems: 'flex-end' }}>
          <span className="caption">Ближайшие выставки</span>
          <Link to="/catalog" className="row" style={{ gap: 8, color: 'var(--muted)', fontSize: 13 }}>Все выставки <Icons.arrow size={16} /></Link>
        </div>

        <div style={{ marginTop: 28 }}>
          {loading && <Loader rows={3} />}
          {error && <ErrorState message={error.message} onRetry={reload} />}
          {!loading && !error && data && (
            <div className="grid grid--3">
              {data.items.map((e) => (
                <Link key={e.id} to={'/exhibitions/' + e.id} className="card card--row">
                  <div className="card__thumb"><img src={asset(e.image)} alt="" loading="lazy" /></div>
                  <div className="stack stack-8">
                    <span className="card__title">{e.title}</span>
                    <span className="card__sub">{e.museum.title} · {dateRange(e.startDate, e.endDate)}</span>
                    <span className="card__sub card__sub--accent">Смотреть · от {money(e.price)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container philosophy">
        <div className="philosophy__text">
          <h2>«Мы верим, что каждый билет — это вход в диалог между произведением и зрителем»</h2>
          <p className="muted">Наша команда — искусствоведы и музейные сотрудники: мы отбираем выставки, проверяем расписание и следим, чтобы билет был у вас ещё до входа в зал.</p>
          <Link to="/museums" className="btn btn--ghost" style={{ display: 'inline-flex', alignItems: 'center' }}>Наши музеи</Link>
        </div>
      </section>
    </>
  );
}
