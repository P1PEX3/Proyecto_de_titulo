import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext.jsx";
import productsData from "../data/products.json";

const WardrobeContext = createContext(null);

const DEFAULT_STATE = {
  activeId: "principal",
  wardrobes: [
    {
      id: "principal",
      name: "Armario principal",
      itemIds: [],
    },
  ],
};

export function WardrobeProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState(DEFAULT_STATE);

  const storageKey = useMemo(
    () => (user ? `outfly_wardrobe_${user.email}` : null),
    [user]
  );

  // Cargar desde localStorage (y migrar formato antiguo si era solo un array de ids)
  useEffect(() => {
    if (!storageKey) {
      setState(DEFAULT_STATE);
      return;
    }
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      setState(DEFAULT_STATE);
      return;
    }

    try {
      const parsed = JSON.parse(raw);

      // Versión antigua: era simplemente [1,2,3,...]
      if (Array.isArray(parsed)) {
        setState({
          activeId: "principal",
          wardrobes: [
            {
              id: "principal",
              name: "Armario principal",
              itemIds: parsed,
            },
          ],
        });
      }
      // Versión nueva: objeto con wardrobes
      else if (parsed && Array.isArray(parsed.wardrobes)) {
        setState(parsed);
      } else {
        setState(DEFAULT_STATE);
      }
    } catch {
      setState(DEFAULT_STATE);
    }
  }, [storageKey]);

  // Guardar en localStorage
  useEffect(() => {
    if (!storageKey) return;
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state, storageKey]);

  const activeWardrobe =
    state.wardrobes.find((w) => w.id === state.activeId) ||
    state.wardrobes[0] ||
    DEFAULT_STATE.wardrobes[0];

  const ids = activeWardrobe.itemIds;

  const items = useMemo(
    () => productsData.filter((p) => ids.includes(p.id)),
    [ids]
  );

  // === Acciones ===

  const setActiveWardrobe = (id) => {
    setState((prev) => {
      if (!prev.wardrobes.find((w) => w.id === id)) return prev;
      return { ...prev, activeId: id };
    });
  };

  const createWardrobe = (name) => {
    setState((prev) => {
      if (prev.wardrobes.length >= 5) {
        // máximo 5
        return prev;
      }
      const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const trimmed = name?.trim() || `Armario ${prev.wardrobes.length + 1}`;
      return {
        ...prev,
        activeId: id,
        wardrobes: [
          ...prev.wardrobes,
          { id, name: trimmed, itemIds: [] },
        ],
      };
    });
  };

  const add = (productId) => {
    setState((prev) => {
      const wardrobes = prev.wardrobes.map((w) => {
        if (w.id !== prev.activeId) return w;
        if (w.itemIds.includes(productId)) return w;
        return { ...w, itemIds: [...w.itemIds, productId] };
      });
      return { ...prev, wardrobes };
    });
  };

  const remove = (productId) => {
    setState((prev) => {
      const wardrobes = prev.wardrobes.map((w) => {
        if (w.id !== prev.activeId) return w;
        return {
          ...w,
          itemIds: w.itemIds.filter((id) => id !== productId),
        };
      });
      return { ...prev, wardrobes };
    });
  };

  const clear = () => {
    setState((prev) => {
      const wardrobes = prev.wardrobes.map((w) =>
        w.id === prev.activeId ? { ...w, itemIds: [] } : w
      );
      return { ...prev, wardrobes };
    });
  };

  // Metadatos para el perfil
  const wardrobesMeta = useMemo(
    () =>
      state.wardrobes.map((w) => ({
        id: w.id,
        name: w.name,
        count: w.itemIds.length,
        active: w.id === state.activeId,
      })),
    [state]
  );

  return (
    <WardrobeContext.Provider
      value={{
        // compatibilidad con lo que ya tenías
        ids,
        items,
        add,
        remove,
        clear,
        // nuevo: multi-armario
        wardrobes: wardrobesMeta,
        activeId: state.activeId,
        setActiveWardrobe,
        createWardrobe,
      }}
    >
      {children}
    </WardrobeContext.Provider>
  );
}

export function useWardrobe() {
  const ctx = useContext(WardrobeContext);
  if (!ctx) throw new Error("useWardrobe debe usarse dentro de WardrobeProvider");
  return ctx;
}
