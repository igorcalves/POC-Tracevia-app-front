import React, { useState, useRef, useCallback } from "react";
import type { Equipment, Module, ContextMenuItem } from "../modules";

type Props = { modules: Module[] };

interface ContextMenu {
  x: number;
  y: number;
  type: "create" | "equipment";
  equipment?: Equipment;
  mapPosition?: { x: number; y: number };
  menuItems?: ContextMenuItem[];
}

export default function Map({ modules }: Props) {
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [draggedEquipment, setDraggedEquipment] = useState<string | null>(null);
  const [isMapDragging, setIsMapDragging] = useState(false);
  const [mapDragStart, setMapDragStart] = useState({ x: 0, y: 0 });
  const [equipmentOffset, setEquipmentOffset] = useState({ x: 0, y: 0 });
  const mapRef = useRef<SVGSVGElement>(null);

  const calculatePanLimits = useCallback((currentZoom: number) => {
    if (!mapRef.current) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };

    const rect = mapRef.current.getBoundingClientRect();
    const mapWidth = 2000 * currentZoom;
    const mapHeight = 1000 * currentZoom;

    const minX = Math.min(0, rect.width - mapWidth);
    const maxX = Math.max(0, rect.width - mapWidth);
    const minY = Math.min(0, rect.height - mapHeight);
    const maxY = Math.max(0, rect.height - mapHeight);

    return { minX, maxX, minY, maxY };
  }, []);

  const applyPanLimits = useCallback(
    (panX: number, panY: number, currentZoom: number) => {
      const limits = calculatePanLimits(currentZoom);
      return {
        x: Math.max(limits.minX, Math.min(limits.maxX, panX)),
        y: Math.max(limits.minY, Math.min(limits.maxY, panY)),
      };
    },
    [calculatePanLimits]
  );

  const getMapPosition = (clientX: number, clientY: number) => {
    if (!mapRef.current) return { x: 0, y: 0 };

    const rect = mapRef.current.getBoundingClientRect();
    const x = (clientX - rect.left - pan.x) / zoom;
    const y = (clientY - rect.top - pan.y) / zoom;
    return { x, y };
  };

  const handleMapRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const mapPosition = getMapPosition(e.clientX, e.clientY);
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      type: "create",
      mapPosition,
    });
  };

  const handleEquipmentRightClick = (
    e: React.MouseEvent,
    equipment: Equipment
  ) => {
    e.preventDefault();
    e.stopPropagation();

    // Buscar o módulo correspondente ao equipamento
    const module = modules.find((m) => m.type === equipment.type);
    if (!module) return;

    // Obter os itens do menu de contexto específicos do módulo
    const menuItems = module.getContextMenuItems(
      equipment,
      (updatedEquipment) => {
        // Função para atualizar equipamento
        setEquipments((prev) =>
          prev.map((eq) => (eq.id === equipment.id ? updatedEquipment : eq))
        );
      },
      () => {
        // Função para deletar equipamento
        setEquipments((prev) => prev.filter((eq) => eq.id !== equipment.id));
      }
    );

    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      type: "equipment",
      equipment,
      menuItems,
    });
  };

  const handleCreateEquipment = (moduleType: string) => {
    const module = modules.find((m) => m.type === moduleType);
    if (module && contextMenu?.mapPosition) {
      module.openCreateModal((equipment) => {
        const newEquipment = {
          ...equipment,
          position: contextMenu.mapPosition!,
        };
        setEquipments((prev) => [...prev, newEquipment]);
      });
    }
    setContextMenu(null);
  };

  const handleMoveEquipment = (equipmentId: string) => {
    setDraggedEquipment(equipmentId);
    setContextMenu(null);
  };

  const handleEquipmentMouseDown = (
    e: React.MouseEvent,
    equipmentId: string
  ) => {
    if (draggedEquipment === equipmentId) {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);

      // Calcular o offset inicial entre o mouse e a posição do equipamento
      const equipment = equipments.find((eq) => eq.id === equipmentId);
      if (equipment && mapRef.current) {
        const rect = mapRef.current.getBoundingClientRect();
        const mouseMapX = (e.clientX - rect.left - pan.x) / zoom;
        const mouseMapY = (e.clientY - rect.top - pan.y) / zoom;

        setEquipmentOffset({
          x: equipment.position.x - mouseMapX,
          y: equipment.position.y - mouseMapY,
        });
      }
    }
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging && draggedEquipment && mapRef.current) {
        // Usar posição absoluta do mouse em vez de delta para evitar problemas com movimento rápido
        const rect = mapRef.current.getBoundingClientRect();
        const mouseMapX = (e.clientX - rect.left - pan.x) / zoom;
        const mouseMapY = (e.clientY - rect.top - pan.y) / zoom;

        // Posicionar o equipamento considerando o offset inicial
        const newX = mouseMapX + equipmentOffset.x;
        const newY = mouseMapY + equipmentOffset.y;

        setEquipments((prev) =>
          prev.map((eq) =>
            eq.id === draggedEquipment
              ? {
                  ...eq,
                  position: { x: newX, y: newY },
                }
              : eq
          )
        );
      } else if (isMapDragging) {
        // Arrastar o mapa - movimento suave
        const deltaX = e.clientX - mapDragStart.x;
        const deltaY = e.clientY - mapDragStart.y;

        const newPanX = pan.x + deltaX;
        const newPanY = pan.y + deltaY;

        // Aplicar limites de pan
        const limitedPan = applyPanLimits(newPanX, newPanY, zoom);

        setPan(limitedPan);
        setMapDragStart({ x: e.clientX, y: e.clientY });
      }
    },
    [
      isDragging,
      draggedEquipment,
      zoom,
      isMapDragging,
      mapDragStart,
      pan,
      equipmentOffset,
      applyPanLimits,
    ]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDraggedEquipment(null);
    setIsMapDragging(false);
  }, []);

  React.useEffect(() => {
    if (isDragging || isMapDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, isMapDragging, handleMouseMove, handleMouseUp]);

  const handleZoomIn = () => {
    if (!mapRef.current) return;

    const rect = mapRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calcular a posição do centro no sistema de coordenadas do SVG antes do zoom
    const svgX = (centerX - pan.x) / zoom;
    const svgY = (centerY - pan.y) / zoom;

    const newZoom = Math.min(zoom * 1.2, 1.3); // APROXIMA até 130% (aumenta o valor)

    // Calcular o novo pan para manter o centro na mesma posição
    const newPanX = centerX - svgX * newZoom;
    const newPanY = centerY - svgY * newZoom;

    // Aplicar limites de pan
    const limitedPan = applyPanLimits(newPanX, newPanY, newZoom);

    setZoom(newZoom);
    setPan(limitedPan);
  };

  const handleZoomOut = () => {
    if (!mapRef.current) return;

    const rect = mapRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const newZoom = Math.max(zoom / 1.2, 1.0); // AFASTA até 100% (diminui o valor)

    // Se chegando a 100%, centralizar o mapa
    if (newZoom <= 1.0) {
      setZoom(1.0);
      setPan({ x: 0, y: 0 });
    } else {
      // Para zoom acima de 100%, manter comportamento normal
      const svgX = (centerX - pan.x) / zoom;
      const svgY = (centerY - pan.y) / zoom;

      const newPanX = centerX - svgX * newZoom;
      const newPanY = centerY - svgY * newZoom;

      // Aplicar limites de pan
      const limitedPan = applyPanLimits(newPanX, newPanY, newZoom);

      setZoom(newZoom);
      setPan(limitedPan);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    if (!mapRef.current) return;

    const rect = mapRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Calcular a posição do mouse no sistema de coordenadas do SVG antes do zoom
    const svgX = (mouseX - pan.x) / zoom;
    const svgY = (mouseY - pan.y) / zoom;

    // Scroll para cima (deltaY < 0) = APROXIMA (aumenta zoom)
    // Scroll para baixo (deltaY > 0) = AFASTA (diminui zoom)
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(1.0, Math.min(1.3, zoom * delta)); // Zoom entre 100% e 130%

    // Se chegando a 100%, centralizar o mapa
    if (newZoom <= 1.0) {
      setZoom(1.0);
      setPan({ x: 0, y: 0 });
    } else {
      // Comportamento normal - manter o mouse na mesma posição
      const newPanX = mouseX - svgX * newZoom;
      const newPanY = mouseY - svgY * newZoom;

      // Aplicar limites de pan
      const limitedPan = applyPanLimits(newPanX, newPanY, newZoom);

      setZoom(newZoom);
      setPan(limitedPan);
    }
  };

  const handleMapClick = () => {
    setContextMenu(null);
  };

  const handleMapMouseDown = (e: React.MouseEvent) => {
    // Só inicia o drag do mapa se zoom diferente de 100% e botão esquerdo
    if (zoom !== 1 && e.button === 0 && !draggedEquipment && !contextMenu) {
      e.preventDefault();
      setIsMapDragging(true);
      setMapDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        border: "none",
        overflow: "hidden",
      }}
    >
      {/* Controles de Zoom */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          gap: "5px",
        }}
      >
        <button onClick={handleZoomIn} style={{ padding: "5px 10px" }}>
          +
        </button>
        <button onClick={handleZoomOut} style={{ padding: "5px 10px" }}>
          -
        </button>
        <div style={{ fontSize: "12px", textAlign: "center" }}>
          {Math.round(zoom * 100)}%
        </div>
      </div>

      {/* Mapa SVG */}
      <svg
        ref={mapRef}
        width="100%"
        height="100%"
        onContextMenu={handleMapRightClick}
        onClick={handleMapClick}
        onMouseDown={handleMapMouseDown}
        onWheel={handleWheel}
        style={{
          cursor: draggedEquipment
            ? "grabbing"
            : isMapDragging
            ? "grabbing"
            : zoom !== 1
            ? "grab"
            : "default",
          userSelect: "none",
          touchAction: "none",
        }}
      >
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Fundo do mapa - cor mais neutra */}
          <rect x="0" y="0" width="2000" height="1000" fill="#e8f5e8" />

          {/* Estrada 1 - Superior */}
          <rect x="0" y="200" width="2000" height="80" fill="#404040" />
          {/* Acostamentos estrada 1 */}
          <rect x="0" y="200" width="2000" height="3" fill="white" />
          <rect x="0" y="277" width="2000" height="3" fill="white" />
          {/* Faixa divisória estrada 1 */}
          <rect x="0" y="238" width="2000" height="1" fill="white" />
          <rect x="0" y="241" width="2000" height="1" fill="white" />
          {/* Linha central tracejada estrada 1 */}
          <g>
            {Array.from({ length: 40 }, (_, i) => (
              <rect
                key={`road1-dash-${i}`}
                x={i * 60}
                y="239"
                width="30"
                height="2"
                fill="#ffeb3b"
              />
            ))}
          </g>

          {/* Estrada 2 - Central */}
          <rect x="0" y="350" width="2000" height="80" fill="#404040" />
          {/* Acostamentos estrada 2 */}
          <rect x="0" y="350" width="2000" height="3" fill="white" />
          <rect x="0" y="427" width="2000" height="3" fill="white" />
          {/* Faixa divisória estrada 2 */}
          <rect x="0" y="388" width="2000" height="1" fill="white" />
          <rect x="0" y="391" width="2000" height="1" fill="white" />
          {/* Linha central tracejada estrada 2 */}
          <g>
            {Array.from({ length: 40 }, (_, i) => (
              <rect
                key={`road2-dash-${i}`}
                x={i * 60}
                y="389"
                width="30"
                height="2"
                fill="#ffeb3b"
              />
            ))}
          </g>

          {/* Estrada 3 - Inferior */}
          <rect x="0" y="500" width="2000" height="80" fill="#404040" />
          {/* Acostamentos estrada 3 */}
          <rect x="0" y="500" width="2000" height="3" fill="white" />
          <rect x="0" y="577" width="2000" height="3" fill="white" />
          {/* Faixa divisória estrada 3 */}
          <rect x="0" y="538" width="2000" height="1" fill="white" />
          <rect x="0" y="541" width="2000" height="1" fill="white" />
          {/* Linha central tracejada estrada 3 */}
          <g>
            {Array.from({ length: 40 }, (_, i) => (
              <rect
                key={`road3-dash-${i}`}
                x={i * 60}
                y="539"
                width="30"
                height="2"
                fill="#ffeb3b"
              />
            ))}
          </g>

          {/* Equipamentos */}
          {equipments.map((equipment) => {
            const module = modules.find((m) => m.type === equipment.type);
            return (
              <g
                key={equipment.id}
                transform={`translate(${equipment.position.x}, ${equipment.position.y})`}
                onContextMenu={(e) => handleEquipmentRightClick(e, equipment)}
                onMouseDown={(e) => handleEquipmentMouseDown(e, equipment.id)}
                style={{
                  cursor:
                    draggedEquipment === equipment.id ? "grabbing" : "pointer",
                  filter:
                    draggedEquipment === equipment.id
                      ? "brightness(1.2)"
                      : "none",
                }}
              >
                {module?.renderMarker(equipment)}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Menu de contexto */}
      {contextMenu && (
        <div
          style={{
            position: "fixed",
            left: contextMenu.x,
            top: contextMenu.y,
            backgroundColor: "black",
            border: "1px solid #ccc",
            borderRadius: "4px",
            padding: "8px 0",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            zIndex: 1000,
            minWidth: "150px",
          }}
        >
          {contextMenu.type === "create" ? (
            <>
              {modules.length > 1 ? (
                modules.map((module) => (
                  <div
                    key={module.type}
                    style={{
                      padding: "8px 16px",
                      cursor: "pointer",
                    }}
                    onClick={() => handleCreateEquipment(module.type)}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#f5f5f5")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    Criar {module.type}
                  </div>
                ))
              ) : (
                <div
                  style={{ padding: "8px 16px", cursor: "pointer" }}
                  onClick={() => handleCreateEquipment(modules[0].type)}
                >
                  Criar {modules[0].type}
                </div>
              )}
            </>
          ) : contextMenu.menuItems ? (
            <>
              {contextMenu.menuItems.map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: "8px 16px",
                    cursor: "pointer",
                    color: item.color || "#333",
                  }}
                  onClick={() => {
                    if (item.label === "Mover") {
                      handleMoveEquipment(contextMenu.equipment!.id);
                    } else {
                      item.action();
                      setContextMenu(null);
                    }
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#f5f5f5")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  {item.label}
                </div>
              ))}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
