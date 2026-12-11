import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { useCart } from '../cart.jsx';
import { asset, Button, ErrorState, Icons, Loader, dateRange, dateTime, money } from '../ui.jsx';

export function Exhibition() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add, favorites, toggleFav } = useCart();
  const { data, loading, error, reload } = useFetch(() => api.exhibition(id), [id]);

  if (loading) return <div className="container" style={{ paddingTop: 40 }}><Loader rows={2} /></div>;
  if (error) return <div className="container" style={{ paddingTop: 40 }}><ErrorState message={error.message} onRetry={reload} /></div>;
  if (!data) return null;

  const fav = favorites.includes(data.id);
  const next = data.sessions.find((s) => s.seatsLeft > 0);

  return (
    <section className="container" style={{ paddingTop: 32 }}>
      <nav className="caption breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/catalog">Каталог</Link>
        <span aria-hidden="true"> / </span>
        <Link to="/catalog?type=TEMPORARY">Выставки</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{data.title}</span>
      </nav>

      <div className="detail">
        <div className="detail__media">
          <img src={asset(data.image)} alt={data.title} />
          <span className="detail__badge">{data.type === 'TEMPORARY' ? 'Временная выставка' : 'Постоянная экспозиция'}</span>
        </div>

        <div className="stack stack-16">
          <h1 style={{ fontSize: 'clamp(28px, 3.4vw, 42px)' }}>{data.title}</h1>
          <div className="row" style={{ gap: 8, color: 'var(--muted)', fontSize: 13 }}>
            <Icons.pin /><span>{data.museum.title} · {data.museum.city}, {data.museum.address}</span>
          </div>
          <div className="row" style={{ gap: 8, color: 'var(--muted)', fontSize: 13 }}>
            <Icons.cal /><span>{dateRange(data.startDate, data.endDate)} · вт–вс, 11:00–21:00</span>
          </div>
          <hr className="divider" />
          <span className="caption">Стоимость</span>
          <div className="row row--between">
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 34 }}>{money(data.price)}</span>
            <span className="dim" style={{ fontSize: 12, maxWidth: 260 }}>Есть студенческий и льготный билет — оформим на входе</span>
          </div>

          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Button disabled={!next} onClick={() => { if (next) { add(next, data); navigate('/cart'); } }}>
              {next ? 'Купить билет' : 'Мест нет'}
            </Button>
            <Button variant="ghost" onClick={() => toggleFav(data.id)} aria-pressed={fav}>
              {fav ? 'В избранном' : 'В избранное'}
            </Button>
          </div>

          <h3>О выставке</h3>
          <p className="muted" style={{ margin: 0 }}>{data.description}</p>

          <div className="panel stack stack-12" style={{ marginTop: 8 }}>
            <span className="caption" style={{ color: 'var(--muted)' }}>Ближайшие сеансы · вт—вс</span>
            {data.sessions.map((s) => (
              <div key={s.id} className="row row--between" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
                <span style={{ fontSize: 13 }}>{dateTime(s.startsAt)} · зал {s.hall}</span>
                <div className="row">
                  <span className="dim" style={{ fontSize: 13 }}>{money(s.price)}</span>
                  <Button size="sm" variant={s.seatsLeft > 0 ? 'outline' : 'ghost'} disabled={s.seatsLeft === 0}
                          onClick={() => { add(s, data); navigate('/cart'); }}>
                    {s.seatsLeft > 0 ? 'Выбрать' : 'Мест нет'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <hr className="divider" style={{ marginTop: 48 }} />
      <div className="row row--between" style={{ paddingTop: 24 }}>
        <Link to="/catalog" className="link-btn">← Вернуться в каталог</Link>
        <span className="dim" style={{ fontSize: 12 }}>Возврат билетов — за 14 дней до сеанса</span>
      </div>
    </section>
  );
}
