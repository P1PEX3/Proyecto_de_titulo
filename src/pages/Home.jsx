import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import products from "../data/products.json";
import { useWardrobe } from "../state/WardrobeContext.jsx";

export default function Home() {
  const { ids, add, remove } = useWardrobe();

  const featured = useMemo(() => products.slice(0, 6), []);
  const nike = useMemo(
    () => products.filter((p) => p.brand.toLowerCase() === "nike").slice(0, 4),
    []
  );
  const zara = useMemo(
    () => products.filter((p) => p.brand.toLowerCase() === "zara").slice(0, 4),
    []
  );

  const formatCLP = (value) =>
    new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  const toggleWardrobe = (id) => {
    if (ids.includes(id)) remove(id);
    else add(id);
  };

  const renderProductCard = (p) => {
    const inWardrobe = ids.includes(p.id);
    return (
      <div key={p.id} className="product-card">
        <Link to={`/product/${p.id}`}>
          <div className="product-image-wrapper">
            {p.image ? (
              <img src={p.image} alt={p.name} />
            ) : (
              <div className="placeholder-img">Sin imagen</div>
            )}
          </div>
        </Link>
        <div className="product-info">
          <div className="product-brand">{p.brand}</div>
          <div className="product-name">{p.name}</div>
          <div className="product-price">{formatCLP(p.price)}</div>
        </div>
        <button
          className={"wardrobe-btn" + (inWardrobe ? " in-wardrobe" : "")}
          onClick={() => toggleWardrobe(p.id)}
        >
          {inWardrobe ? "Quitar del armario" : "Añadir al armario"}
        </button>
      </div>
    );
  };

  return (
    <div className="page home-page">
      {/* HERO principal */}
      <section className="home-hero">
        <div className="home-hero-text">
          <div className="home-hero-badge">Armario virtual inteligente</div>
          <h1 className="home-hero-title">
            Organiza tus outfits,
            <br />
            encuentra el mejor precio.
          </h1>
          <p className="home-hero-subtitle">
            OUTFLY analiza tus prendas, te ayuda a combinar y muestra el
            historial de precios para que nunca pagues de más.
          </p>
          <div className="home-hero-actions">
            <Link to="/wardrobe" className="primary-btn hero-btn">
              Ver mi armario
            </Link>
            <Link to="/search" className="secondary-btn hero-btn">
              Explorar catálogo
            </Link>
          </div>
          <p className="home-hero-note">
            *Proyecto académico – datos de productos obtenidos desde marcas
            reales.
          </p>
        </div>

        <div className="home-hero-panel">
          <div className="home-hero-panel-title">Resumen rápido</div>
          <ul className="home-hero-panel-list">
            <li>✅ Historial de precios por producto</li>
            <li>✅ Varias colecciones de armarios</li>
            <li>✅ Filtros por marca, género y categoría</li>
            <li>✅ Vista detallada por prenda</li>
          </ul>
        </div>
      </section>

      {/* Anuncios / bloques destacados */}
      <section className="home-announcements">
        <div className="home-banner home-banner-1">
          <h3>Tu armario digital</h3>
          <p>
            Guarda tus prendas favoritas y visualiza combinaciones sin tener que
            vaciar el closet.
          </p>
          <Link to="/wardrobe" className="home-banner-link">
            Abrir mi armario →
          </Link>
        </div>

        <div className="home-banner home-banner-2">
          <h3>Comparador de precios</h3>
          <p>
            Revisa cómo ha cambiado el precio de una prenda en distintas
            tiendas.
          </p>
          <span className="home-banner-tag">Historial de precios</span>
        </div>

        <div className="home-banner home-banner-3">
          <h3>Outfits por marca</h3>
          <p>
            Filtra por marca, género y categoría para construir un estilo
            coherente.
          </p>
          <Link to="/search?gender=hombre" className="home-banner-link">
            Ver ropa hombre →
          </Link>
        </div>
      </section>

      {/* Sección destacados */}
      <section className="home-section">
        <div className="home-section-header">
          <h2>Destacados</h2>
          <span className="subtle">
            Algunos de los productos que actualmente están en el catálogo.
          </span>
        </div>
        <div className="grid">{featured.map(renderProductCard)}</div>
      </section>

      {/* Sección por marca: Nike */}
      {nike.length > 0 && (
        <section className="home-section">
          <div className="home-section-header">
            <h2>Nike</h2>
            <span className="subtle">
              Zapatillas y prendas deportivas basadas en productos reales.
            </span>
          </div>
          <div className="grid">{nike.map(renderProductCard)}</div>
        </section>
      )}

      {/* Sección por marca: Zara */}
      {zara.length > 0 && (
        <section className="home-section">
          <div className="home-section-header">
            <h2>Zara</h2>
            <span className="subtle">
              Vestidos, camisetas y jeans con estilos urbanos.
            </span>
          </div>
          <div className="grid">{zara.map(renderProductCard)}</div>
        </section>
      )}
    </div>
  );
}
