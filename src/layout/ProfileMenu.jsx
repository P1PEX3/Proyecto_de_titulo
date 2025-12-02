import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom"; // 👈 agrega useNavigate
import { useAuth } from "../state/AuthContext.jsx";

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef();
  const navigate = useNavigate(); // 👈 lo usamos para redirigir

  const toggleMenu = () => setOpen((prev) => !prev);

  // Cerrar menú al hacer click afuera
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="profile-menu-wrapper" ref={menuRef}>
      <button className="profile-menu-btn" onClick={toggleMenu}>
        <div className="profile-icon">
          {user?.email?.[0]?.toUpperCase() || "U"}
        </div>
        <span className="profile-text">Perfil</span>
        <span className={`profile-arrow ${open ? "rotated" : ""}`}>▼</span>
      </button>

      {open && (
        <div className="profile-dropdown">
          <Link to="/profile" className="profile-item">
            Mi Perfil
          </Link>
          <div className="profile-divider" />

          <Link to="/wardrobe" className="profile-item">
            Mis Armarios
          </Link>
          <div className="profile-divider" />

          <button
            className="profile-item"
            onClick={() => {
              logout();        // limpia el usuario (y localStorage si ya lo cambiaste en AuthContext)
              setOpen(false);  // cierra el menú
              navigate("/");   // 👈 te manda al inicio (puedes poner "/login" si prefieres)
            }}
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
