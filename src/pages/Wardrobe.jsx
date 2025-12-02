import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useWardrobe } from "../state/WardrobeContext.jsx";

export default function Wardrobe() {
  const { items, remove, clear } = useWardrobe();

  const formatCLP = (value) =>
    new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  // Orden fijo de categorías
  const CATEGORY_ORDER = ["ropa", "zapatillas", "accesorios", "otros"];

  const cap = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  // Agrupamos por categoría y ORDENAMOS según CATEGORY_ORDER
  const grouped = useMemo(() => {
    const map = new Map();

    items.forEach((p) => {
      const rawCat = (p.category || "Otros").toString().trim();
      const key = rawCat.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          label: cap(rawCat),
          products: [],
        });
      }
      map.get(key).products.push(p);
    });

    const entries = Array.from(map.entries());

    entries.sort(([keyA], [keyB]) => {
      const idxA = CATEGORY_ORDER.indexOf(keyA);
      const idxB = CATEGORY_ORDER.indexOf(keyB);

      const orderA = idxA === -1 ? CATEGORY_ORDER.length : idxA;
      const orderB = idxB === -1 ? CATEGORY_ORDER.length : idxB;

      if (orderA !== orderB) return orderA - orderB;
      return keyA.localeCompare(keyB);
    });

    return entries;
  }, [items]);

  const total = useMemo(
    () =>
      items.reduce(
        (sum, p) => sum + (typeof p.price === "number" ? p.price : 0),
        0
      ),
    [items]
  );

  if (!items.length) {
    return (
      <div className="page">
        <h2>Mi armario</h2>
        <p className="subtle">
          Aún no tienes prendas guardadas. Ve al catálogo y agrega productos a
          tu armario.
        </p>
        <Link to="/search" className="primary-btn">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Mi armario</h2>
      <p className="subtle">
        Haz clic en el <strong>nombre</strong> o la <strong>imagen</strong> de
        la prenda para ver el detalle. Usa el botón <strong>Eliminar</strong> si
        ya no quieres tenerla en este armario.
      </p>

      {/* 🔽 LISTA VERTICAL, no grid */}
      <div className="wardrobe-vertical">
        {grouped.map(([key, group]) => (
          <div key={key} className="wardrobe-column">
            <h3>{group.label}</h3>
            {group.products.map((p) => (
              <div key={p.id} className="wardrobe-item">
                <div className="wardrobe-item-main">
                  <Link to={`/product/${p.id}`}>
                    <div className="wardrobe-item-thumb">
                      {p.image ? (
                        <img src={p.image} alt={p.name} />
                      ) : (
                        <span>Sin imagen</span>
                      )}
                    </div>
                  </Link>
                  <div className="wardrobe-item-text">
                    <Link
                      to={`/product/${p.id}`}
                      className="wardrobe-item-name-link"
                    >
                      <span className="wardrobe-item-name">{p.name}</span>
                    </Link>
                    <span className="wardrobe-item-brand">{p.brand}</span>
                  </div>
                </div>

                <div className="wardrobe-item-right">
                  <span className="wardrobe-item-price">
                    {formatCLP(p.price)}
                  </span>
                  <button
                    className="wardrobe-item-delete"
                    type="button"
                    onClick={() => remove(p.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="wardrobe-footer">
        <button className="secondary-btn" onClick={clear}>
          Vaciar armario
        </button>
        <div className="wardrobe-footer-total">
          <span>Total:&nbsp;</span>
          <strong>{formatCLP(total)}</strong>
        </div>
      </div>
    </div>
  );
}
