import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { Button, ErrorState, Field, Loader, StatusPill, dateShort } from '../ui.jsx';

const EMPTY = {
  title: '', description: '', museumId: '', startDate: '', endDate: '',
  price: 500, hall: '', type: 'TEMPORARY', status: 'DRAFT', image: '/img/exhibitions/flowers.jpg'
};

export function Admin() {
  const list = useFetch(() => api.adminExhibitions(), []);
  const museums = useFetch(() => api.museums(), []);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing && form.museumId === '' && museums.data?.items?.length) {
      setForm((f) => ({ ...f, museumId: museums.data.items[0].id }));
    }
  }, [museums.data]);

  const startEdit = (row) => {
    setEditing(row.id);
    setErrors({});
    setNotice('');
    api.exhibition(row.id).then((e) => setForm({
      title: e.title, description: e.description, museumId: e.museum.id,
      startDate: String(e.startDate).slice(0, 10), endDate: String(e.endDate).slice(0, 10),
      price: e.price, hall: e.hall || '', type: e.type, status: e.status, image: e.image || ''
    })).catch((err) => setNotice(err.message));
  };

  const resetForm = () => { setEditing(null); setErrors({}); setForm({ ...EMPTY, museumId: museums.data?.items?.[0]?.id || '' }); };

  const submit = async (ev) => {
    ev.preventDefault();
    setNotice('');
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Минимум 3 символа';
    if (form.description.trim().length < 10) e.description = 'Минимум 10 символов';
    if (!form.startDate || !form.endDate) e.startDate = 'Укажите даты';
    else if (new Date(form.endDate) < new Date(form.startDate)) e.endDate = 'Дата окончания раньше начала';
    if (!form.museumId) e.museumId = 'Выберите музей';
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      const payload = {
        title: form.title, description: form.description, museumId: form.museumId,
        startDate: form.startDate, endDate: form.endDate,
        price: Number(form.price), hall: form.hall || null,
        type: form.type, status: form.status, image: form.image || null
      };
      if (editing) await api.updateExhibition(editing, payload);
      else await api.createExhibition(payload);
      setNotice(editing ? 'Изменения сохранены' : 'Выставка создана');
      resetForm();
      list.reload();
    } catch (err) {
      if (err.details?.length) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row) => {
    if (!window.confirm('Удалить выставку «' + row.title + '»?')) return;
    try {
      await api.deleteExhibition(row.id);
      setNotice('Выставка удалена');
      if (editing === row.id) resetForm();
      list.reload();
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <section className="container" style={{ paddingTop: 40 }}>
      <span className="caption caption--accent">Редактор · выставки</span>
      <div className="row row--between" style={{ alignItems: 'flex-end', marginTop: 8 }}>
        <h1>{editing ? 'Изменение выставки' : 'Новая выставка'}</h1>
        <Link to="/catalog" className="link-btn">Смотреть каталог →</Link>
      </div>

      <div className="admin">
        <form className="stack stack-16" onSubmit={submit} noValidate>
          <div className="grid grid--2">
            <Field label="Название" value={form.title} error={errors.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Field as="select" label="Музей" value={form.museumId} error={errors.museumId} onChange={(e) => setForm({ ...form, museumId: e.target.value })}>
              <option value="">Выберите музей</option>
              {(museums.data?.items || []).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </Field>
            <Field label="Дата начала" type="date" value={form.startDate} error={errors.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Field label="Дата окончания" type="date" value={form.endDate} error={errors.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            <Field label="Цена, ₽" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Field label="Зал" value={form.hall} onChange={(e) => setForm({ ...form, hall: e.target.value })} />
            <Field as="select" label="Тип" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="TEMPORARY">Временная</option>
              <option value="PERMANENT">Постоянная</option>
            </Field>
            <Field as="select" label="Статус" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="DRAFT">Черновик</option>
              <option value="PUBLISHED">Опубликовано</option>
            </Field>
          </div>
          <Field as="textarea" label="Описание" value={form.description} error={errors.description}
                 onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Field label="Афиша (путь к изображению)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <div className="row">
            <Button type="submit" disabled={busy}>{busy ? 'Сохраняем…' : editing ? 'Сохранить' : 'Создать'}</Button>
            {editing && <Button type="button" variant="ghost" onClick={resetForm}>Отмена</Button>}
          </div>
          {notice && <div className="caption" role="status" style={{ color: 'var(--muted)' }}>{notice}</div>}
        </form>

        <aside className="stack stack-12">
          <span className="caption" style={{ color: 'var(--muted)' }}>Все выставки</span>
          {list.loading && <Loader rows={1} />}
          {list.error && <ErrorState message={list.error.message} onRetry={list.reload} />}
          {!list.loading && !list.error && (
            <div className="admin-list">
              {(list.data?.items || []).map((row) => (
                <div key={row.id} className={'admin-row' + (editing === row.id ? ' is-editing' : '')}>
                  <div className="stack" style={{ gap: 4 }}>
                    <span style={{ fontSize: 14 }}>{row.title}</span>
                    <span className="dim" style={{ fontSize: 11 }}>{row.museum} · {dateShort(row.startDate)}</span>
                  </div>
                  <StatusPill status={row.status} />
                  <div className="row" style={{ gap: 4 }}>
                    <Button size="sm" variant="ghost" onClick={() => startEdit(row)}>Править</Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(row)} aria-label="Удалить">×</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
