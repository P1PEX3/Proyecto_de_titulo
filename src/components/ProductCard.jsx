import React from "react";
import { Link } from "react-router-dom";
import { useWardrobe } from "../state/WardrobeContext.jsx";

export default function ProductCard({ product }) {
  const { ids, add, remove } = useWardrobe();
  const inWardrobe = ids.includes(product.id);

  const toggleWardrobe = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWardrobe) {
      remove(product.id);
    } else {
      add(product.id);
    }
  };

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-image-wrapper">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <div className="placeholder-img">Sin imagen</div>
        )}
      </div>
      <div className="product-info">
        <div className="product-brand">{product.brand}</div>
        <div className="product-name">{product.name}</div>
        <div className="product-price">
          {new Intl.NumberFormat("es-CL", {
            style: "currency",
            currency: "CLP",
            maximumFractionDigits: 0,
          }).format(product.price ?? 0)}
        </div>
      </div>
      <button
        className={`wardrobe-btn ${inWardrobe ? "in-wardrobe" : ""}`}
        onClick={toggleWardrobe}
      >
        {inWardrobe ? "Quitar del armario" : "Agregar al armario"}
      </button>
    </Link>
  );
}