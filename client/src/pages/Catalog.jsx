import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { asset, Button, EmptyState, ErrorState, Field, Loader, dateRange, money } from '../ui.jsx';

export function Catalog() {
  const [params, setParams] = useSearchParams();

  const filters = {
    q: params.get('q') || '',
    museum: params.get('museum') || '',
    type: params.get('type') || '',
    maxPrice: params.get('maxPrice') || '',
    sort: params.get('sort') || 'date',
    page: Math.max(1, Number(params.get('page') || 1))
  };

  const PAGE_SIZE = 9;
  const query = { sort: filters.sort, pageSize: PAGE_SIZE, page: filters.page };
  if (filters.q) query.q = filters.q;
  if (filters.museum) query.museum = filters.museum;
  if (filters.type) query.type = filters.type;
  if (filters.maxPrice) query.maxPrice = filters.maxPrice;

  const { data, loading, error, reload } = useFetch(() => api.exhibitions(query), [JSON.stringify(query)]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const reset = () => setParams(new URLSearchParams(), { replace: true });
  const goPage = (page) => {
    const next = new URLSearchParams(params);
    if (page <= 1) next.delete('page'); else next.set('page', String(page));
    setParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const activeCount = [filters.q, filters.museum, filters.type, filters.maxPrice].filter(Boolean).length;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <section className="container" style={{ paddingTop: 40 }}>
      <span className="caption caption--accent">Каталог · выставки</span>
      <div className="row row--between" style={{ marginTop: 8, alignItems: 'flex-end' }}>
        <h1>{filters.type === 'TEMPORARY' ? 'Выставки' : 'Выставки и музеи'}</h1>
        <span className="dim" style={{ fontSize: 13 }} aria-live="polite">Найдено {data ? data.total : '…'}</span>
      </div>

      <div className="filters" role="group" aria-label="Фильтры каталога">
        <Field as="select" label="Музей" value={filters.museum} onChange={(e) => setFilter('museum', e.target.value)}>
          <option value="">Все музеи</option>
          {(data?.filters?.museums || []).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </Field>
        <Field as="select" label="Тип" value={filters.type} onChange={(e) => setFilter('type', e.target.value)}>
          <option value="">Любой тип</option>
          <option value="TEMPORARY">Временная</option>
          <option value="PERMANENT">Постоянная</option>
        </Field>
        <Field as="select" label="Цена" value={filters.maxPrice} onChange={(e) => setFilter('maxPrice', e.target.value)}>
          <option value="">Любая</option>
          <option value="450">До 450 ₽</option>
          <option value="550">До 550 ₽</option>
          <option value="700">До 700 ₽</option>
        </Field>
        <Field as="select" label="Сортировка" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
          <option value="date">По дате</option>
          <option value="price">По цене</option>
          <option value="title">По названию</option>
        </Field>
        {activeCount > 0 && <Button variant="ghost" size="sm" onClick={reset}>Сбросить ({activeCount})</Button>}
      </div>

      {filters.q && (
        <div className="row" style={{ marginTop: 16, gap: 8 }}>
          <span className="dim">Поиск: «{filters.q}»</span>
          <button className="link-btn" onClick={() => setFilter('q', '')}>очистить</button>
        </div>
      )}

      <div style={{ marginTop: 32 }}>
        {loading && <Loader rows={6} />}
        {error && <ErrorState message={error.message} onRetry={reload} />}
        {!loading && !error && data && data.items.length === 0 && (
          <EmptyState
            title="Ничего не нашлось"
            text="Попробуйте убрать часть фильтров — например, диапазон цены или музей."
            action={<Button variant="ghost" onClick={reset}>Сбросить фильтры</Button>}
          />
        )}
        {!loading && !error && data && data.items.length > 0 && (
          <div className="grid grid--3">
            {data.items.map((e) => (
              <Link key={e.id} to={'/exhibitions/' + e.id} className="card">
                <div className="card__media">
                  <img src={asset(e.image)} alt="" loading="lazy" />
                  <span className="card__badge">от {money(e.price)}</span>
                </div>
                <span className="card__title">{e.title}</span>
                <span className="card__meta">{e.museum.title} · {dateRange(e.startDate, e.endDate)}</span>
                <span className="card__sub">{e.sessionsLeft > 0 ? e.sessionsLeft + ' сеанса со свободными местами' : 'мест нет'}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {!loading && !error && data && totalPages > 1 && (
        <nav className="pagination" aria-label="Страницы каталога">
          <button className="page-btn" onClick={() => goPage(filters.page - 1)} disabled={filters.page <= 1} aria-label="Предыдущая страница">←</button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              className={'page-btn' + (filters.page === i + 1 ? ' is-active' : '')}
              onClick={() => goPage(i + 1)}
              aria-current={filters.page === i + 1 ? 'page' : undefined}
            >{i + 1}</button>
          ))}
          <button className="page-btn" onClick={() => goPage(filters.page + 1)} disabled={filters.page >= totalPages} aria-label="Следующая страница">→</button>
          <span className="dim" style={{ fontSize: 12, marginLeft: 12 }}>Страница {filters.page} из {totalPages}</span>
        </nav>
      )}
    </section>
  );
}
