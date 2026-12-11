import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './Layout.jsx';
import { Home } from './pages/Home.jsx';
import { Login } from './pages/Login.jsx';
import { Catalog } from './pages/Catalog.jsx';
import { Museums } from './pages/Museums.jsx';
import { Exhibition } from './pages/Exhibition.jsx';
import { Cart } from './pages/Cart.jsx';
import { Tickets } from './pages/Tickets.jsx';
import { Profile } from './pages/Profile.jsx';
import { Admin } from './pages/Admin.jsx';
import { Favorites } from './pages/Favorites.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { RequireAuth, RequireAdmin } from './guards.jsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="museums" element={<Museums />} />
        <Route path="exhibitions/:id" element={<Exhibition />} />
        <Route path="cart" element={<Cart />} />
        <Route path="tickets" element={<RequireAuth><Tickets /></RequireAuth>} />
        <Route path="profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="favorites" element={<RequireAuth><Favorites /></RequireAuth>} />
        <Route path="admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
