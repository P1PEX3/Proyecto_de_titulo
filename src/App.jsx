import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Header from "./layout/Header.jsx";
import Home from "./pages/Home.jsx";
import SearchResults from "./pages/SearchResults.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Wardrobe from "./pages/Wardrobe.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import { AuthProvider, useAuth } from "./state/AuthContext.jsx";
import { WardrobeProvider } from "./state/WardrobeContext.jsx";

// 🔒 Ruta protegida: solo deja pasar si hay usuario autenticado
function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <WardrobeProvider>
        <div className="app-root">
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/product/:id" element={<ProductDetail />} />

              {/* Rutas protegidas */}
              <Route
                path="/wardrobe"
                element={
                  <PrivateRoute>
                    <Wardrobe />
                  </PrivateRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                }
              />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </WardrobeProvider>
    </AuthProvider>
  );
}
