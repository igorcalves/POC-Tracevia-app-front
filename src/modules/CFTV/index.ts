import { createElement } from "react";
import { createRoot } from "react-dom/client";
import type { Module, Equipment, ContextMenuItem } from "../index";
import { CameraMarker } from "./CameraMarker";
import { CreateCFTModal } from "./CreateCFTModal";

const CFTVModule: Module = {
  type: "CFTV",
  renderMarker: (equipment: Equipment) => {
    return createElement(CameraMarker, { equipment });
  },
  openCreateModal: (onCreate: (equipment: Equipment) => void) => {
    // Criar container para o modal
    const modalContainer = document.createElement("div");
    modalContainer.id = "cftv-modal-container";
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
      createElement(CreateCFTModal, {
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
        label: "Mudar Nome",
        action: () => {
          const newName = prompt(
            "Digite o novo nome da câmera:",
            equipment.name || equipment.id
          );
          if (newName && newName.trim()) {
            onUpdate({
              ...equipment,
              name: newName.trim(),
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

export default CFTVModule;
