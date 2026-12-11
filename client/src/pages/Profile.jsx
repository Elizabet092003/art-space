import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Button, Field } from '../ui.jsx';

export function Profile() {
  const { user, patchUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', city: '', birthDate: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setForm({
      firstName: user.firstName || '', lastName: user.lastName || '',
      phone: user.phone || '', city: user.city || '',
      birthDate: user.birthDate ? String(user.birthDate).slice(0, 10) : ''
    });
  }, [user]);

  const validate = () => {
    const e = {};
    if (form.firstName.trim().length < 2) e.firstName = 'Укажите имя';
    if (form.lastName.trim().length < 2) e.lastName = 'Укажите фамилию';
    if (form.phone && !/^\+7 \d{3} \d{3}-\d{2}-\d{2}$/.test(form.phone)) e.phone = 'Формат: +7 999 123-45-67';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setNotice('');
    if (!validate()) return;
    setSaving(true);
    try {
      const res = await api.updateMe({
        firstName: form.firstName, lastName: form.lastName,
        phone: form.phone || null, city: form.city || null, birthDate: form.birthDate || null
      });
      patchUser(res.user);
      setNotice('Данные сохранены');
    } catch (e) {
      if (e.details?.length) setErrors(Object.fromEntries(e.details.map((d) => [d.field, d.message])));
      else setNotice(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container" style={{ paddingTop: 40 }}>
      <div className="profile-nav">
        <Link to="/profile" className="is-active">Данные</Link>
        <Link to="/tickets">Билеты</Link>
        <Link to="/favorites">Избранное</Link>
      </div>

      <h1 style={{ marginTop: 24 }}>Личные данные</h1>
      <p className="dim" style={{ marginTop: 8 }}>Данные нужны для оформления билета и не передаются музеям.</p>

      <div className="profile-grid" style={{ marginTop: 24 }}>
        <form className="stack stack-16" onSubmit={submit} noValidate>
          <div className="grid grid--2">
            <Field label="Имя" value={form.firstName} error={errors.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <Field label="Фамилия" value={form.lastName} error={errors.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            <Field label="Почта" value={user?.email || ''} disabled hint="Подтверждена · изменить нельзя" />
            <Field label="Телефон" value={form.phone} error={errors.phone} placeholder="+7 999 123-45-67"
                   onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Field label="Город" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Field label="Дата рождения" type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <Button type="submit" disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить'}</Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/')}>Отмена</Button>
          </div>
          {notice && <div className="caption" style={{ color: 'var(--muted)' }} role="status">{notice}</div>}
        </form>

        <aside className="panel stack stack-16" style={{ height: 'fit-content' }}>
          <span className="caption">Аккаунт</span>
          <hr className="divider" />
          <div className="stack stack-8">
            <span>Почта подтверждена</span>
            <span className="dim" style={{ fontSize: 12 }}>Изменения сохраняются сразу</span>
          </div>
          <hr className="divider" />
          <div className="stack stack-8">
            <span>Выйти из аккаунта</span>
            <span className="dim" style={{ fontSize: 12 }}>Билеты останутся в профиле</span>
            <button className="link-btn" onClick={() => { logout(); navigate('/'); }}>Выйти</button>
          </div>
          {user?.role === 'ADMIN' && (
            <>
              <hr className="divider" />
              <Link to="/admin" className="link-btn">Редактор выставок</Link>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
