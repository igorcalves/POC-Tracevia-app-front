import React, { useState } from "react";
import type { Equipment } from "../index";

interface CreateCFTModalProps {
  onClose: () => void;
  onCreate: (equipment: Equipment) => void;
}

export const CreateCFTModal: React.FC<CreateCFTModalProps> = ({
  onClose,
  onCreate,
}) => {
  const [cameraId, setCameraId] = useState(`CAM-${Date.now()}`);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!cameraId.trim()) {
      alert("Por favor, digite um ID para a câmera");
      return;
    }

    // Criar um novo equipamento CFTV
    const newEquipment: Equipment = {
      id: cameraId.trim(),
      type: "CFTV",
      position: { x: 0, y: 0 }, // Será sobrescrito pelo Map com a posição do clique
    };

    onCreate(newEquipment);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10000,
      }}
      onClick={handleBackdropClick}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "24px",
          borderRadius: "8px",
          width: "400px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: "0 0 20px 0", color: "#333" }}>
          Criar Nova Câmera CFTV
        </h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "4px",
                fontWeight: "500",
              }}
            >
              ID da Câmera:
            </label>
            <input
              type="text"
              value={cameraId}
              onChange={(e) => setCameraId(e.target.value)}
              placeholder="Ex: CAM-001"
              style={{
                width: "100%",
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
              }}
              autoFocus
            />
          </div>
          <div
            style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "8px 16px",
                border: "1px solid #ddd",
                backgroundColor: "white",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{
                padding: "8px 16px",
                border: "none",
                backgroundColor: "#007bff",
                color: "white",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Criar Câmera
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
