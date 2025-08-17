import { createElement } from "react";
import { createRoot } from "react-dom/client";
import type { Module, Equipment, ContextMenuItem } from "../index";
import { GPSMarker } from "./GPSMarker";
import { CreateGPSModal } from "./CreateGPSModal";

const GPSModule: Module = {
  type: "GPS",
  renderMarker: (equipment: Equipment) => {
    return createElement(GPSMarker, { equipment });
  },
  openCreateModal: (onCreate: (equipment: Equipment) => void) => {
    // Criar container para o modal
    const modalContainer = document.createElement("div");
    modalContainer.id = "gps-modal-container";
    document.body.appendChild(modalContainer);

    // Criar root do React
    const root = createRoot(modalContainer);

    const closeModal = () => {
      root.unmount();
      document.body.removeChild(modalContainer);
    };

    const handleCreate = (equipment: Equipment) => {
      onCreate(equipment);
      closeModal();
    };

    // Renderizar o modal
    root.render(
      createElement(CreateGPSModal, {
        onClose: closeModal,
        onCreate: handleCreate,
      })
    );
  },
  getContextMenuItems: (
    equipment: Equipment,
    onUpdate: (updatedEquipment: Equipment) => void,
    onDelete: () => void
  ): ContextMenuItem[] => {
    return [
      {
        label: "Mudar Coordenadas",
        action: () => {
          const currentCoords =
            equipment.coordinates ||
            `${equipment.position.x.toFixed(2)}, ${equipment.position.y.toFixed(
              2
            )}`;
          const newCoords = prompt(
            "Digite as novas coordenadas (formato: lat, lng):",
            currentCoords
          );
          if (newCoords && newCoords.trim()) {
            onUpdate({
              ...equipment,
              coordinates: newCoords.trim(),
            });
          }
        },
      },
      {
        label: "Mover",
        action: () => {
          // Esta ação será interceptada pelo Map component
        },
      },
      {
        label: "Excluir",
        action: onDelete,
        color: "#d32f2f",
      },
    ];
  },
};

export default GPSModule;
