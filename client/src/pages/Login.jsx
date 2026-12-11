import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { asset, Button, Field } from '../ui.jsx';
import { useAuth } from '../auth.jsx';

export function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: 'elizaveta@mail.ru', password: 'elizaveta2026' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) navigate(location.state?.from || '/', { replace: true });

  const validate = () => {
    const e = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = 'Введите корректную почту';
    if (form.password.length < 8) e.password = 'Минимум 8 символов';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setServerError(err.message);
      if (err.details?.length) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login">
      <div className="login__media" aria-hidden="true">
        <img src={asset('/img/hero.jpg')} alt="" />
      </div>
      <div className="login__form">
        {location.state?.from && (
          <p className="notice" role="status">
            Чтобы открыть эту страницу, войдите. После входа вернём вас обратно.
          </p>
        )}
        <span className="caption caption--accent">Личный кабинет</span>
        <h1 style={{ marginTop: 8 }}>Вход в ArtSpace</h1>
        <p className="muted" style={{ marginTop: 12, marginBottom: 28 }}>Билеты привязаны к почте: купили на сайте или в кассе — они уже в профиле.</p>
        <form className="stack stack-16" onSubmit={submit} noValidate>
          <Field label="Почта" type="email" autoComplete="email" value={form.email} error={errors.email}
                 onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Field label="Пароль" type="password" autoComplete="current-password" value={form.password} error={errors.password}
                 onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {serverError && <div className="field__error" role="alert">{serverError}</div>}
          <Button type="submit" disabled={loading}>{loading ? 'Входим…' : 'Войти'}</Button>
        </form>
        <div className="row row--between" style={{ marginTop: 16 }}>
          <span className="caption">Нет аккаунта</span>
          <Link to="/register" className="link-btn">Зарегистрироваться по почте</Link>
        </div>
        <p className="dim" style={{ fontSize: 11, marginTop: 24 }}>Демо-доступ: elizaveta@mail.ru / elizaveta2026</p>
      </div>
    </section>
  );
}
