import React from "react";
import type { Equipment } from "../index";

interface CameraMarkerProps {
  equipment: Equipment;
}

export const CameraMarker: React.FC<CameraMarkerProps> = ({ equipment }) => {
  return (
    <g>
      {/* Círculo de fundo */}
      <circle
        cx="0"
        cy="0"
        r="15"
        fill="#007bff"
        stroke="#fff"
        strokeWidth="2"
      />

      {/* Ícone da câmera */}
      <g transform="translate(-8, -8)">
        <rect x="2" y="4" width="12" height="8" rx="2" fill="white" />
        <rect x="4" y="6" width="8" height="4" rx="1" fill="#007bff" />
        <circle cx="8" cy="8" r="2" fill="white" />
        <rect x="1" y="6" width="2" height="4" fill="white" />
      </g>

      {/* Tooltip invisível para melhor área de clique */}
      <circle cx="0" cy="0" r="20" fill="transparent">
        <title>
          {equipment.name
            ? `${equipment.name} (${equipment.id})`
            : `Câmera ${equipment.id}`}
        </title>
      </circle>
    </g>
  );
};
