import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../cart.jsx';
import { useAuth } from '../auth.jsx';
import { asset, Button, EmptyState, Field, Icons, dateTime, money } from '../ui.jsx';

export function Cart() {
  const { items, remove, setQty, clear, total } = useCart();
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);

  if (done) {
    return (
      <section className="container" style={{ paddingTop: 48, maxWidth: 720 }}>
        <span className="caption caption--accent">Заказ оформлен</span>
        <h1 style={{ marginTop: 8 }}>Билеты у вас</h1>
        <p className="muted">Мы отправили их на {email}. Показывайте код на входе — или откройте профиль.</p>
        <div className="panel stack stack-12" style={{ marginTop: 24 }}>
          {done.tickets.map((t) => (
            <div key={t.id} className="row row--between">
              <div className="stack stack-8">
                <span className="card__title" style={{ fontSize: 18 }}>{t.session.exhibition.title}</span>
                <span className="card__sub">{dateTime(t.session.startsAt)}</span>
              </div>
              <span className="pill pill--ok">{t.code}</span>
            </div>
          ))}
          <hr className="divider" />
          <div className="row row--between"><span>Итого</span><strong>{money(done.total)}</strong></div>
        </div>
        <div className="row" style={{ marginTop: 24 }}>
          <Link to="/tickets" className="btn">Мои билеты</Link>
          <Link to="/catalog" className="btn btn--ghost">В каталог</Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container" style={{ paddingTop: 48 }}>
        <h1>Корзина</h1>
        <div style={{ marginTop: 24 }}>
          <EmptyState title="Пока пусто" text="Выберите выставку в каталоге — билеты появятся здесь."
                      action={<Link to="/catalog" className="btn">Смотреть выставки</Link>} />
        </div>
      </section>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setEmailError('Введите корректную почту'); return; }
    setEmailError('');
    setLoading(true);
    try {
      const res = await api.createOrder({ email, items: items.map((i) => ({ sessionId: i.sessionId, quantity: i.quantity })) });
      setDone(res);
      clear();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container" style={{ paddingTop: 40 }}>
      <span className="caption caption--accent">Корзина</span>
      <div className="row row--between" style={{ marginTop: 8, alignItems: 'flex-end' }}>
        <h1>Билеты к оплате</h1>
        <span className="dim" style={{ fontSize: 13 }}>{items.length} позиции</span>
      </div>

      <div className="cart">
        <div className="stack" style={{ gap: 0 }}>
          {items.map((i) => (
            <div key={i.sessionId} className="cart__row">
              <img src={asset(i.image)} alt="" className="cart__img" />
              <div className="stack stack-8" style={{ flex: 1 }}>
                <span className="card__title" style={{ fontSize: 21 }}>{i.title}</span>
                <span className="card__meta">{i.museum}</span>
                <span className="card__sub">{dateTime(i.startsAt)} · зал {i.hall}</span>
                <div className="qty">
                  <button aria-label="Меньше" onClick={() => setQty(i.sessionId, i.quantity - 1)}><Icons.minus /></button>
                  <span>{i.quantity}</span>
                  <button aria-label="Больше" onClick={() => setQty(i.sessionId, i.quantity + 1)}><Icons.plus /></button>
                </div>
              </div>
              <div className="stack stack-8" style={{ alignItems: 'flex-end' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 24 }}>{money(i.price * i.quantity)}</span>
                <button className="icon-btn" onClick={() => remove(i.sessionId)} aria-label="Удалить"><Icons.trash /></button>
              </div>
            </div>
          ))}
        </div>

        <form className="panel stack stack-16" onSubmit={submit} noValidate style={{ height: 'fit-content' }}>
          <span className="caption" style={{ color: 'var(--muted)' }}>Итого</span>
          <hr className="divider" />
          <div className="row row--between"><span className="muted">Билеты ({items.length})</span><span>{money(total)}</span></div>
          <div className="row row--between"><span className="muted">Сервисный сбор</span><span>0 ₽</span></div>
          <hr className="divider" />
          <div className="row row--between" style={{ alignItems: 'baseline' }}>
            <span>К оплате</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{money(total)}</span>
          </div>
          <Field label="Почта для билетов" type="email" value={email} error={emailError}
                 onChange={(e) => setEmail(e.target.value)} hint="Билеты придут на эту почту и появятся в профиле" />
          {error && <div className="field__error" role="alert">{error}</div>}
          <Button type="submit" disabled={loading}>{loading ? 'Оформляем…' : 'Оплатить'}</Button>
        </form>
      </div>
    </section>
  );
}
