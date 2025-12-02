import React, { useMemo } from "react";
import { useParams } from "react-router-dom";
import products from "../data/products.json";
import stores from "../data/stores.json";
import historyData from "../data/priceHistory.json";
import { useWardrobe } from "../state/WardrobeContext.jsx";

const storeById = Object.fromEntries(stores.map((s) => [s.id, s]));

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const product = products.find((p) => p.id === productId);
  const { ids, add, remove } = useWardrobe();
  const inWardrobe = ids.includes(productId);

  const history = useMemo(() => {
    const raw = historyData[String(productId)] || [];
    // aplanar series a una lista simple {storeName, date, price}
    const rows = [];
    raw.forEach((entry) => {
      const store = storeById[entry.storeId];
      const storeName = store?.name || `Tienda ${entry.storeId}`;
      (entry.series || []).forEach((point) => {
        rows.push({
          storeName,
          date: point.date,
          price: point.price,
        });
      });
    });
    // ordenar por fecha descendente (si viene como string AAAA-MM-DD funciona bien)
    return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [productId]);

  if (!product) {
    return (
      <div className="page">
        <p>Producto no encontrado.</p>
      </div>
    );
  }

  const toggleWardrobe = () => {
    if (inWardrobe) remove(productId);
    else add(productId);
  };

  const formatCLP = (value) =>
    new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  return (
    <div className="page product-detail-page">
      <div className="product-detail-main">
        <div className="product-detail-image">
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <div className="placeholder-img">Sin imagen</div>
          )}
        </div>
        <div className="product-detail-info">
          <h3>{product.brand}</h3>
          <h2>{product.name}</h2>
          <p className="price-big">{formatCLP(product.price)}</p>
          <p>
            <strong>Color:</strong> {product.color || "—"}
          </p>
          <p>
            <strong>Categoría:</strong> {product.category || "—"}
          </p>
          <button className="primary-btn" onClick={toggleWardrobe}>
            {inWardrobe ? "Quitar del armario" : "Agregar al armario"}
          </button>
        </div>
      </div>

      <section className="product-history">
        <h3>Histórico de precios</h3>
        {!history.length && <p>No hay historial registrado para este producto.</p>}
        {!!history.length && (
          <table className="history-table">
            <thead>
              <tr>
                <th>Tienda</th>
                <th>Fecha</th>
                <th>Precio</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.storeName}</td>
                  <td>{row.date}</td>
                  <td>{formatCLP(row.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}