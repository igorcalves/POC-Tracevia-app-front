import React from "react";
import type { Equipment } from "../index";

interface GPSMarkerProps {
  equipment: Equipment;
}

export const GPSMarker: React.FC<GPSMarkerProps> = ({ equipment }) => {
  return (
    <g>
      {/* Círculo de fundo */}
      <circle
        cx="0"
        cy="0"
        r="15"
        fill="#28a745"
        stroke="#fff"
        strokeWidth="2"
      />

      {/* Ícone do GPS */}
      <g transform="translate(-6, -10)">
        {/* Pin do GPS */}
        <path
          d="M6 2 C4 2 2 4 2 6 C2 8 6 14 6 14 S10 8 10 6 C10 4 8 2 6 2 Z"
          fill="white"
        />
        <circle cx="6" cy="6" r="2" fill="#28a745" />
      </g>

      {/* Tooltip invisível para melhor área de clique */}
      <circle cx="0" cy="0" r="20" fill="transparent">
        <title>
          {equipment.coordinates
            ? `GPS ${equipment.id} - ${equipment.coordinates}`
            : `GPS ${equipment.id}`}
        </title>
      </circle>
    </g>
  );
};
