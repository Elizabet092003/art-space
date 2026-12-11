import React from 'react';
import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="container" style={{ paddingTop: 80, paddingBottom: 80 }}>
      <span className="caption caption--accent">404</span>
      <h1 style={{ marginTop: 8 }}>Такой страницы нет</h1>
      <p className="muted">Возможно, выставка закончилась или ссылка устарела.</p>
      <Link to="/catalog" className="btn" style={{ marginTop: 24, display: 'inline-flex' }}>В каталог</Link>
    </section>
  );
}
