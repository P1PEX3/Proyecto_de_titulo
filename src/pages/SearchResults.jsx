import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import products from "../data/products.json";
import { useWardrobe } from "../state/WardrobeContext.jsx";

export default function SearchResults() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const query = (params.get("q") || "").toLowerCase();
  const genderFromUrl = (params.get("gender") || "all").toLowerCase();

  const [gender, setGender] = useState(genderFromUrl);
  const [category, setCategory] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");

  const { ids, add, remove } = useWardrobe();

  useEffect(() => {
    setGender(genderFromUrl);
  }, [genderFromUrl]);

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category.toLowerCase());
    });
    return Array.from(set);
  }, []);

  // Productos filtrados generales (para la grilla de abajo)
  const filtered = useMemo(() => {
    return products.filter((p) => {
      const text = `${p.name} ${p.brand}`.toLowerCase();

      if (query && !text.includes(query)) return false;

      if (gender !== "all" && p.gender?.toLowerCase() !== gender) return false;

      if (category !== "all" && p.category?.toLowerCase() !== category)
        return false;

      if (maxPrice) {
        const limit = Number(maxPrice);
        if (!isNaN(limit) && p.price > limit) return false;
      }

      return true;
    });
  }, [query, gender, category, maxPrice]);

  // Productos del género actual (para secciones especiales y círculos)
  const genderProducts = useMemo(() => {
    if (gender === "all") return [];
    return products.filter(
      (p) => p.gender?.toLowerCase() === gender && typeof p.price === "number"
    );
  }, [gender]);

  // "Más vistos" (primeros N del género)
  const topViewed = useMemo(() => genderProducts.slice(0, 6), [genderProducts]);

  // "Mejores precios" (más baratos)
  const bestOffers = useMemo(() => {
    const sorted = [...genderProducts].sort((a, b) => a.price - b.price);
    return sorted.slice(0, 6);
  }, [genderProducts]);

  // 👉 Círculos de categorías para Hombre / Mujer
  const genderCategoryCircles = useMemo(() => {
    if (gender === "all") return [];
    const map = new Map();
    genderProducts.forEach((p) => {
      const cat = (p.category || "").toLowerCase();
      if (!cat) return;
      if (!map.has(cat)) {
        map.set(cat, {
          category: cat,
          sample: p, // guardamos un producto para usar su imagen
        });
      }
    });
    return Array.from(map.values());
  }, [genderProducts, gender]);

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

  const renderCard = (p) => {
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

  const cap = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  const titleByGender =
    gender === "hombre" ? "Hombre" : gender === "mujer" ? "Mujer" : "Todos";

  return (
    <div className="page">
      <h2>Catálogo {titleByGender}</h2>
      {query && (
        <p className="subtle">
          Buscando: <strong>{query}</strong>
        </p>
      )}

      {/* Círculos de categorías por género */}
      {!query && gender !== "all" && genderCategoryCircles.length > 0 && (
        <section className="gender-categories">
          <h3>{titleByGender}</h3>
          <div className="gender-categories-row">
            {genderCategoryCircles.map(({ category: cat, sample }) => {
              const isActive = category === cat;
              return (
                <button
                  key={cat}
                  className={
                    "gender-category-circle" + (isActive ? " active" : "")
                  }
                  type="button"
                  onClick={() => setCategory(isActive ? "all" : cat)}
                >
                  <div className="gender-category-img">
                    {sample.image ? (
                      <img src={sample.image} alt={cat} />
                    ) : (
                      <span>{cap(cat)}</span>
                    )}
                  </div>
                  <span className="gender-category-label">{cap(cat)}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Secciones especiales SOLO cuando hay género fijo y NO hay texto de búsqueda */}
      {!query && gender !== "all" && (
        <>
          {topViewed.length > 0 && (
            <section className="home-section">
              <div className="home-section-header">
                <h3>Más vistos ({titleByGender})</h3>
                <span className="subtle">
                  Prendas destacadas de este catálogo.
                </span>
              </div>
              <div className="grid">{topViewed.map(renderCard)}</div>
            </section>
          )}

          {bestOffers.length > 0 && (
            <section className="home-section">
              <div className="home-section-header">
                <h3>Mejores precios ({titleByGender})</h3>
                <span className="subtle">
                  Productos ordenados desde el precio más bajo.
                </span>
              </div>
              <div className="grid">{bestOffers.map(renderCard)}</div>
            </section>
          )}

          <hr style={{ margin: "24px 0", borderColor: "#555" }} />
        </>
      )}

      {/* Filtros */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Género</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value.toLowerCase())}
          >
            <option value="all">Todos</option>
            <option value="hombre">Hombre</option>
            <option value="mujer">Mujer</option>
            <option value="unisex">Unisex</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Categoría</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">Todas</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cap(cat)}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Precio máximo</label>
          <input
            type="number"
            min="0"
            placeholder="Ej: 50000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
      </div>

      {/* Resultados generales */}
      {!filtered.length && (
        <p className="subtle">No se encontraron productos con esos filtros.</p>
      )}

      <div className="grid">{filtered.map(renderCard)}</div>
    </div>
  );
}
