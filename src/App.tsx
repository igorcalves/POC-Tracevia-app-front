import { useState, useEffect } from "react";
import Map from "./components/Map";
import { loadModules } from "./moduleLoader";
import type { Module } from "./modules";

export default function App() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initModules = async () => {
      try {
        // Carrega os módulos ativos (você pode configurar quais módulos carregar)
        const activeModuleNames = ["CFTV", "GPS"];
        const loadedModules = await loadModules(activeModuleNames);
        console.log("Módulos carregados:", loadedModules);
        setModules(loadedModules);
      } catch (error) {
        console.error("Erro ao carregar módulos:", error);
      } finally {
        setLoading(false);
      }
    };

    initModules();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          backgroundColor: "#4a7c59",
        }}
      >
        <h1 style={{ color: "white" }}>Mapa Modular</h1>
        <p style={{ color: "white" }}>Carregando módulos...</p>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Informações dos módulos */}
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 10,
          zIndex: 1000,
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          color: "white",
          padding: "8px 12px",
          borderRadius: "4px",
          fontSize: "14px",
        }}
      >
        Módulos ativos: {modules.length} (
        {modules.map((m) => m.type).join(", ")})
      </div>
      <Map modules={modules} />
    </div>
  );
}
