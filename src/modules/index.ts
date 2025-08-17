import React from "react";

export interface Equipment {
  id: string;
  type: string;
  position: { x: number; y: number };
  name?: string;
  coordinates?: string;
}

export interface ContextMenuItem {
  label: string;
  action: () => void;
  color?: string;
}

export interface Module {
  type: string;
  renderMarker: (equipment: Equipment) => React.ReactElement;
  openCreateModal: (onCreate: (equipment: Equipment) => void) => void;
  getContextMenuItems: (
    equipment: Equipment,
    onUpdate: (updatedEquipment: Equipment) => void,
    onDelete: () => void
  ) => ContextMenuItem[];
}
