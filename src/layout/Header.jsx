import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import ProfileMenu from "./ProfileMenu.jsx";

export default function Header() {
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = (e) => {
    e.preventDefault();
    const q = term.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setTerm(params.get("q") || "");
  }, [location.search]);

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" className="logo">
          <span className="logo-main">OUT</span>
          <span className="logo-accent">FLY</span>
        </Link>
      </div>

      <form className="search-bar" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Busca un producto"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <button type="submit">🔍</button>
      </form>

      <nav className="header-nav">
        <Link to="/search?gender=hombre">Hombre</Link>
        <Link to="/search?gender=mujer">Mujer</Link>

        {/* Solo el menú de perfil, sin link Armario separado */}
        <ProfileMenu />
      </nav>
    </header>
  );
}
