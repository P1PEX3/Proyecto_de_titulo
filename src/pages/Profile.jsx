import React, { useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";
import { useWardrobe } from "../state/WardrobeContext.jsx";
import { Link } from "react-router-dom";

export default function Profile() {
  const { user } = useAuth();
  const {
    wardrobes,
    setActiveWardrobe,
    createWardrobe,
    items,
  } = useWardrobe();

  const [newName, setNewName] = useState("");

  const totalItems = items.length;
  const totalWardrobes = wardrobes.length;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createWardrobe(newName);
    setNewName("");
  };

  return (
    <div className="page profile-page">
      {/* CABECERA PERFIL */}
      <section className="profile-header">
        <div className="avatar-circle avatar-large">
          {user?.email?.[0]?.toUpperCase() || "U"}
        </div>
        <div>
          <h2>Mi perfil</h2>
          <p className="subtle">{user?.email}</p>
        </div>
      </section>

      {/* TARJETAS PRINCIPALES */}
      <section className="profile-cards">
        {/* Stats y links */}
        <div className="profile-card">
          <h3>Resumen</h3>
          <div className="profile-stats-grid">
            <div>
              <div className="stat-label">Prendas en armario activo</div>
              <div className="stat-value">{totalItems}</div>
            </div>
            <div>
              <div className="stat-label">Armarios creados</div>
              <div className="stat-value">{totalWardrobes}</div>
            </div>
          </div>

          <div className="profile-links">
            <Link to="/wardrobe" className="profile-link-btn">
              Ver armario activo
            </Link>
            <Link to="/search" className="profile-link-btn">
              Seguir explorando productos
            </Link>
          </div>
        </div>

        {/* Gestión de armarios */}
        <div className="profile-card">
          <h3>Mis armarios</h3>
          <p className="subtle">
            Puedes crear hasta 5 armarios. Selecciona uno para que sea el
            armario activo donde se guardan las prendas.
          </p>

          <ul className="wardrobe-list">
            {wardrobes.map((w) => (
              <li
                key={w.id}
                className={`wardrobe-row ${w.active ? "active" : ""}`}
                onClick={() => setActiveWardrobe(w.id)}
              >
                <div>
                  <div className="wardrobe-row-name">{w.name}</div>
                  <div className="wardrobe-row-sub">
                    {w.count} prenda{w.count === 1 ? "" : "s"}
                    {w.active ? " · Activo" : ""}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {wardrobes.length < 5 && (
            <form className="new-wardrobe-form" onSubmit={handleCreate}>
              <input
                type="text"
                placeholder="Nombre del nuevo armario"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <button type="submit" className="primary-btn small">
                Crear
              </button>
            </form>
          )}

          {wardrobes.length >= 5 && (
            <p className="subtle" style={{ marginTop: "8px" }}>
              Ya tienes el máximo de 5 armarios.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
