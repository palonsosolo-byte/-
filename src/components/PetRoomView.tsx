import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FlipHorizontal2,
  Minus,
  Moon,
  Move,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  FURNITURE_CATALOG,
  ROOM_FLOOR_PRESETS,
  ROOM_WALL_PRESETS,
} from '../data/catalog';
import {
  AppState,
  FurnitureKind,
  RoomFloorPreset,
  RoomFurnitureItem,
  RoomState,
  RoomWallPreset,
} from '../types/knitpet';
import { PetPortrait } from './PetPortrait';

interface PetRoomViewProps {
  state: AppState;
  isDrowsy: boolean;
  onUpdateRoom: (updater: (prev: RoomState) => RoomState) => void;
  onResetRoom: () => void;
}

const ITEM_SIZES: Record<FurnitureKind, { w: number; h: number }> = {
  armchair: { w: 120, h: 112 },
  sofa: { w: 176, h: 102 },
  bed: { w: 124, h: 72 },
  cat_tree: { w: 108, h: 168 },
  coffee_table: { w: 96, h: 80 },
  bookshelf: { w: 116, h: 146 },
  yarn_basket: { w: 80, h: 70 },
  plant: { w: 88, h: 124 },
  floor_lamp: { w: 72, h: 162 },
  rug: { w: 220, h: 86 },
  window: { w: 140, h: 140 },
  wall_art: { w: 96, h: 106 },
};

function FurnitureArt({
  kind,
  color,
  isEvening,
}: {
  kind: FurnitureKind;
  color: string;
  isEvening: boolean;
}) {
  switch (kind) {
    case 'armchair':
      return (
        <svg viewBox="0 0 120 112" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Legs */}
          <rect x="24" y="88" width="8" height="18" rx="3" fill="#6E4E37" />
          <rect x="88" y="88" width="8" height="18" rx="3" fill="#6E4E37" />
          {/* Backrest */}
          <rect x="20" y="16" width="80" height="58" rx="22" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <path d="M40 34 Q60 40 80 34" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.28" fill="none" strokeLinecap="round" />
          <circle cx="44" cy="44" r="2.2" fill="#3B352E" opacity="0.25" />
          <circle cx="76" cy="44" r="2.2" fill="#3B352E" opacity="0.25" />
          {/* Seat cushion */}
          <rect x="22" y="60" width="76" height="24" rx="10" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <rect x="26" y="63" width="68" height="8" rx="4" fill="#FFFFFF" opacity="0.2" />
          {/* Armrests */}
          <rect x="10" y="48" width="22" height="44" rx="10" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <rect x="88" y="48" width="22" height="44" rx="10" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          {/* Cozy pillow */}
          <rect x="34" y="46" width="26" height="20" rx="6" transform="rotate(-10 47 56)" fill="#F7EFE2" stroke="#3B352E" strokeWidth="1.8" />
        </svg>
      );

    case 'sofa':
      return (
        <svg viewBox="0 0 176 102" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="20" y="80" width="9" height="16" rx="3" fill="#6E4E37" />
          <rect x="147" y="80" width="9" height="16" rx="3" fill="#6E4E37" />
          <rect x="16" y="16" width="144" height="52" rx="18" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <line x1="88" y1="22" x2="88" y2="62" stroke="#3B352E" strokeWidth="1.8" opacity="0.22" />
          <rect x="18" y="54" width="69" height="24" rx="9" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <rect x="89" y="54" width="69" height="24" rx="9" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <rect x="6" y="42" width="22" height="42" rx="10" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <rect x="148" y="42" width="22" height="42" rx="10" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          {/* Throw pillows */}
          <rect x="30" y="38" width="26" height="22" rx="6" transform="rotate(-8 43 49)" fill="#FAF4EA" stroke="#3B352E" strokeWidth="1.8" />
          <rect x="122" y="40" width="24" height="20" rx="6" transform="rotate(9 134 50)" fill="#E8F1ED" stroke="#3B352E" strokeWidth="1.8" />
        </svg>
      );

    case 'bed':
      return (
        <svg viewBox="0 0 124 72" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <ellipse cx="62" cy="56" rx="54" ry="12" fill="#2A241E" opacity="0.16" />
          <ellipse cx="62" cy="39" rx="52" ry="22" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <ellipse cx="62" cy="38" rx="38" ry="14" fill="#FAF5EC" stroke="#3B352E" strokeWidth="1.8" />
          <path d="M22 40 Q62 56 102 40" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.3" fill="none" strokeLinecap="round" />
          {/* Cute ear details on pet bed rim */}
          <circle cx="28" cy="21" r="7" fill={color} stroke="#3B352E" strokeWidth="2" />
          <circle cx="96" cy="21" r="7" fill={color} stroke="#3B352E" strokeWidth="2" />
        </svg>
      );

    case 'cat_tree':
      return (
        <svg viewBox="0 0 108 168" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Base */}
          <rect x="12" y="142" width="84" height="16" rx="6" fill={color} stroke="#3B352E" strokeWidth="2.2" />
          {/* Posts */}
          <rect x="26" y="76" width="14" height="68" rx="4" fill="#DFC7A7" stroke="#3B352E" strokeWidth="2" />
          <path d="M26 88 L40 88 M26 100 L40 100 M26 112 L40 112 M26 124 L40 124 M26 136 L40 136" stroke="#B89970" strokeWidth="1.8" />
          <rect x="68" y="36" width="14" height="108" rx="4" fill="#DFC7A7" stroke="#3B352E" strokeWidth="2" />
          <path d="M68 48 L82 48 M68 60 L82 60 M68 72 L82 72 M68 84 L82 84 M68 96 L82 96 M68 108 L82 108 M68 120 L82 120 M68 132 L82 132" stroke="#B89970" strokeWidth="1.8" />
          {/* Cozy house box */}
          <rect x="16" y="64" width="46" height="40" rx="8" fill={color} stroke="#3B352E" strokeWidth="2.2" />
          <circle cx="39" cy="86" r="11" fill="#463D36" />
          {/* Top perch */}
          <rect x="44" y="24" width="52" height="16" rx="7" fill={color} stroke="#3B352E" strokeWidth="2.2" />
          <path d="M46 24 Q70 16 94 24" fill="#FAF5EC" stroke="#3B352E" strokeWidth="1.6" />
          {/* Dangling yarn ball toy */}
          <line x1="56" y1="40" x2="56" y2="54" stroke="#6E5A44" strokeWidth="1.6" />
          <circle cx="56" cy="57" r="5" fill="#E89EB0" stroke="#3B352E" strokeWidth="1.5" />
        </svg>
      );

    case 'coffee_table':
      return (
        <svg viewBox="0 0 96 80" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <line x1="22" y1="36" x2="18" y2="72" stroke="#6E4E37" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="74" y1="36" x2="78" y2="72" stroke="#6E4E37" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="48" y1="40" x2="48" y2="70" stroke="#5A3E2A" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="48" cy="34" rx="40" ry="12" fill={color} stroke="#3B352E" strokeWidth="2.2" />
          <ellipse cx="48" cy="31" rx="34" ry="8" fill="#FFFFFF" opacity="0.16" />
          {/* Cozy teacup */}
          <rect x="30" y="18" width="16" height="13" rx="3" fill="#FAF6EE" stroke="#3B352E" strokeWidth="1.8" />
          <path d="M46 21 Q51 21 51 25 Q51 28 46 28" fill="none" stroke="#3B352E" strokeWidth="1.8" />
          <path d="M35 13 Q37 9 35 6 M41 13 Q43 9 41 6" stroke="#9BA5A0" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7" />
          {/* Small yarn ball */}
          <circle cx="65" cy="27" r="7.5" fill="#D98A4E" stroke="#3B352E" strokeWidth="1.6" />
          <path d="M60 24 Q65 27 70 25" stroke="#FAF6EE" strokeWidth="1.3" fill="none" />
        </svg>
      );

    case 'bookshelf':
      return (
        <svg viewBox="0 0 116 146" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="10" y="10" width="96" height="128" rx="6" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          {/* Inner cavities */}
          <rect x="18" y="18" width="80" height="32" rx="2" fill="#4A3A2E" opacity="0.32" />
          <rect x="18" y="58" width="80" height="32" rx="2" fill="#4A3A2E" opacity="0.32" />
          <rect x="18" y="98" width="80" height="30" rx="2" fill="#4A3A2E" opacity="0.32" />
          {/* Row 1 books */}
          <rect x="22" y="24" width="11" height="26" rx="2" fill="#7EA894" stroke="#3B352E" strokeWidth="1.3" />
          <rect x="34" y="22" width="12" height="28" rx="2" fill="#E8CFA2" stroke="#3B352E" strokeWidth="1.3" />
          <rect x="47" y="26" width="10" height="24" rx="2" fill="#E59EB0" stroke="#3B352E" strokeWidth="1.3" />
          <circle cx="78" cy="39" r="10" fill="#B5A8CF" stroke="#3B352E" strokeWidth="1.4" />
          <path d="M71 36 Q78 40 85 35" stroke="#FAF6EE" strokeWidth="1.3" fill="none" />
          {/* Row 2 yarn skeins & potted mini plant */}
          <rect x="24" y="72" width="16" height="18" rx="3" fill="#D89A72" stroke="#3B352E" strokeWidth="1.3" />
          <ellipse cx="32" cy="68" rx="7" ry="6" fill="#5C9172" stroke="#3B352E" strokeWidth="1.2" />
          <rect x="58" y="64" width="11" height="26" rx="2" fill="#8DA2B5" stroke="#3B352E" strokeWidth="1.3" />
          <rect x="70" y="62" width="12" height="28" rx="2" fill="#C97C63" stroke="#3B352E" strokeWidth="1.3" />
          <rect x="83" y="66" width="10" height="24" rx="2" fill="#FAF5EC" stroke="#3B352E" strokeWidth="1.3" />
          {/* Row 3 baskets */}
          <rect x="22" y="106" width="32" height="22" rx="4" fill="#DFC7A7" stroke="#3B352E" strokeWidth="1.4" />
          <rect x="62" y="106" width="32" height="22" rx="4" fill="#DFC7A7" stroke="#3B352E" strokeWidth="1.4" />
          <line x1="28" y1="117" x2="48" y2="117" stroke="#8C6B48" strokeWidth="2" strokeLinecap="round" />
          <line x1="68" y1="117" x2="88" y2="117" stroke="#8C6B48" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'yarn_basket':
      return (
        <svg viewBox="0 0 80 70" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Yarn balls peeking out */}
          <circle cx="28" cy="24" r="12" fill="#E89EB0" stroke="#3B352E" strokeWidth="1.8" />
          <path d="M20 20 Q28 24 36 19 M22 28 Q30 25 36 29" stroke="#FFFFFF" strokeWidth="1.4" fill="none" opacity="0.65" />
          <circle cx="52" cy="23" r="13" fill="#7EA894" stroke="#3B352E" strokeWidth="1.8" />
          <path d="M43 19 Q52 24 61 18" stroke="#FFFFFF" strokeWidth="1.4" fill="none" opacity="0.65" />
          <circle cx="40" cy="18" r="11" fill="#E8B86D" stroke="#3B352E" strokeWidth="1.8" />
          {/* Knitting needles */}
          <line x1="50" y1="28" x2="66" y2="4" stroke="#8C6242" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="66.5" cy="3.5" r="2.6" fill="#2D6A56" />
          {/* Woven basket body */}
          <path d="M12 28 L68 28 L60 62 L20 62 Z" fill={color} stroke="#3B352E" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="9" y="24" width="62" height="8" rx="4" fill={color} stroke="#3B352E" strokeWidth="2.2" />
          <path d="M17 40 H63 M19 50 H61 M28 32 L30 62 M40 32 L40 62 M52 32 L50 62" stroke="#3B352E" strokeWidth="1.4" opacity="0.28" />
        </svg>
      );

    case 'plant':
      return (
        <svg viewBox="0 0 88 124" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Stems */}
          <path d="M44 76 Q32 48 18 38 M44 76 Q44 38 44 20 M44 76 Q58 46 70 36" stroke="#3E6B50" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          {/* Soft botanical leaves */}
          <ellipse cx="20" cy="38" rx="14" ry="18" transform="rotate(-38 20 38)" fill={color} stroke="#2E4E3B" strokeWidth="2" />
          <ellipse cx="44" cy="24" rx="15" ry="20" fill={color} stroke="#2E4E3B" strokeWidth="2" />
          <ellipse cx="68" cy="36" rx="14" ry="18" transform="rotate(35 68 36)" fill={color} stroke="#2E4E3B" strokeWidth="2" />
          <ellipse cx="32" cy="54" rx="11" ry="14" transform="rotate(-50 32 54)" fill={color} stroke="#2E4E3B" strokeWidth="1.8" opacity="0.92" />
          <ellipse cx="58" cy="54" rx="11" ry="14" transform="rotate(48 58 54)" fill={color} stroke="#2E4E3B" strokeWidth="1.8" opacity="0.92" />
          {/* Terracotta pot */}
          <path d="M26 78 L62 78 L56 116 L32 116 Z" fill="#C9886A" stroke="#3B352E" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="22" y="72" width="44" height="9" rx="3.5" fill="#D99878" stroke="#3B352E" strokeWidth="2.2" />
        </svg>
      );

    case 'floor_lamp':
      return (
        <svg viewBox="0 0 72 162" className="w-full h-full overflow-visible drop-shadow-sm" aria-hidden="true">
          {/* Warm glow halo in evening mode */}
          {isEvening && (
            <circle cx="36" cy="48" r="56" fill="#FFD98E" opacity="0.28" />
          )}
          {/* Pole & base */}
          <ellipse cx="36" cy="150" rx="20" ry="6" fill="#6E5238" stroke="#3B352E" strokeWidth="2" />
          <rect x="33.5" y="48" width="5" height="102" fill="#8C6A4A" stroke="#3B352E" strokeWidth="1.6" />
          {/* Cord pull */}
          <line x1="28" y1="54" x2="28" y2="70" stroke="#3B352E" strokeWidth="1.2" />
          <circle cx="28" cy="71.5" r="2.2" fill="#E5B24C" />
          {/* Lamp shade */}
          <path
            d="M18 16 L54 16 L62 52 L10 52 Z"
            fill={isEvening ? '#FFE7A8' : color}
            stroke="#3B352E"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <ellipse cx="36" cy="52" rx="26" ry="4" fill={isEvening ? '#FFF5CC' : '#FAF3E3'} opacity="0.7" />
        </svg>
      );

    case 'rug':
      return (
        <svg viewBox="0 0 220 86" className="w-full h-full" aria-hidden="true">
          <ellipse cx="110" cy="43" rx="104" ry="37" fill={color} stroke="#3B352E" strokeWidth="2" opacity="0.96" />
          <ellipse cx="110" cy="43" rx="84" ry="29" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="7 5" opacity="0.65" />
          <ellipse cx="110" cy="43" rx="60" ry="20" fill="none" stroke="#3B352E" strokeWidth="1.4" opacity="0.18" />
          <ellipse cx="110" cy="43" rx="34" ry="11" fill="#FFFFFF" opacity="0.22" />
        </svg>
      );

    case 'window':
      return (
        <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          {/* Arch sky */}
          <path
            d="M22 120 L22 58 A48 48 0 0 1 118 58 L118 120 Z"
            fill={isEvening ? '#1C2942' : '#CFE6F5'}
            stroke="#3B352E"
            strokeWidth="2.6"
          />
          {isEvening ? (
            <>
              <circle cx="88" cy="46" r="11" fill="#FBE5A2" />
              <circle cx="93" cy="43" r="9.5" fill="#1C2942" />
              <circle cx="46" cy="44" r="2" fill="#FFF7D6" />
              <circle cx="62" cy="30" r="1.6" fill="#FFF7D6" />
              <circle cx="40" cy="68" r="1.4" fill="#FFF7D6" />
              <circle cx="98" cy="74" r="1.8" fill="#FFF7D6" />
            </>
          ) : (
            <>
              <circle cx="88" cy="46" r="11" fill="#FFF2B8" opacity="0.9" />
              <ellipse cx="48" cy="48" rx="14" ry="7" fill="#FFFFFF" opacity="0.85" />
              <ellipse cx="58" cy="44" rx="10" ry="6" fill="#FFFFFF" opacity="0.85" />
              <ellipse cx="90" cy="86" rx="18" ry="8" fill="#FFFFFF" opacity="0.7" />
            </>
          )}
          {/* Frame mullions */}
          <path d="M22 58 A48 48 0 0 1 118 58 L118 120 L22 120 Z" fill="none" stroke={color} strokeWidth="7" />
          <line x1="70" y1="12" x2="70" y2="120" stroke={color} strokeWidth="5.5" />
          <line x1="22" y1="74" x2="118" y2="74" stroke={color} strokeWidth="5.5" />
          <path d="M22 58 A48 48 0 0 1 118 58 L118 120 L22 120 Z" fill="none" stroke="#3B352E" strokeWidth="2.2" />
          {/* Curtains */}
          <path d="M18 120 Q36 86 24 28 L12 36 Q18 82 8 120 Z" fill="#F2ECE1" stroke="#3B352E" strokeWidth="1.8" opacity="0.9" />
          <path d="M122 120 Q104 86 116 28 L128 36 Q122 82 132 120 Z" fill="#F2ECE1" stroke="#3B352E" strokeWidth="1.8" opacity="0.9" />
          {/* Sill */}
          <rect x="10" y="118" width="120" height="11" rx="4" fill={color} stroke="#3B352E" strokeWidth="2.2" />
        </svg>
      );

    case 'wall_art':
      return (
        <svg viewBox="0 0 96 106" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 6 L34 18 M48 6 L62 18" stroke="#6E5A44" strokeWidth="1.6" />
          <rect x="12" y="18" width="72" height="80" rx="6" fill={color} stroke="#3B352E" strokeWidth="2.4" />
          <rect x="20" y="26" width="56" height="64" rx="2" fill="#FAF6EE" />
          {/* Botanical yarn motif */}
          <circle cx="48" cy="54" r="18" fill="#E8F1ED" />
          <path d="M48 76 Q48 56 48 38" stroke="#2D6A56" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="39" cy="54" rx="8" ry="4.5" transform="rotate(-35 39 54)" fill="#7EA894" />
          <ellipse cx="57" cy="48" rx="8" ry="4.5" transform="rotate(35 57 48)" fill="#7EA894" />
          <circle cx="48" cy="36" r="5" fill="#E8B86D" />
        </svg>
      );
  }
}

export function PetRoomView({
  state,
  isDrowsy,
  onUpdateRoom,
  onResetRoom,
}: PetRoomViewProps) {
  const { room } = state;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [editMode, setEditMode] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [catalogCat, setCatalogCat] = useState<'all' | 'furniture' | 'decor' | 'wall'>('all');
  const draggingRef = useRef<{
    target: 'item' | 'pet';
    id?: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const wallPreset = ROOM_WALL_PRESETS[room.wallPreset] ?? ROOM_WALL_PRESETS.cream;
  const floorPreset = ROOM_FLOOR_PRESETS[room.floorPreset] ?? ROOM_FLOOR_PRESETS.oak;
  const isEvening = room.lighting === 'evening' || room.wallPreset === 'evening';

  const selectedItem = useMemo(
    () => room.items.find((i) => i.id === selectedId) ?? null,
    [room.items, selectedId]
  );

  const selectedMeta = useMemo(
    () =>
      selectedItem
        ? FURNITURE_CATALOG.find((c) => c.kind === selectedItem.kind) ?? null
        : null,
    [selectedItem]
  );

  const sortedItems = useMemo(
    () => [...room.items].sort((a, b) => a.zIndex - b.zIndex),
    [room.items]
  );

  const filteredCatalog = useMemo(
    () =>
      catalogCat === 'all'
        ? FURNITURE_CATALOG
        : FURNITURE_CATALOG.filter((c) => c.category === catalogCat),
    [catalogCat]
  );

  const handleStagePointerDown = () => {
    setSelectedId(null);
  };

  const handleItemPointerDown = (
    e: React.PointerEvent,
    item: RoomFurnitureItem
  ) => {
    if (!editMode) return;
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pointerX = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerY = ((e.clientY - rect.top) / rect.height) * 100;
    setSelectedId(item.id);
    draggingRef.current = {
      target: 'item',
      id: item.id,
      offsetX: item.x - pointerX,
      offsetY: item.y - pointerY,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePetPointerDown = (e: React.PointerEvent) => {
    if (!editMode) return;
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pointerX = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerY = ((e.clientY - rect.top) / rect.height) * 100;
    setSelectedId(null);
    draggingRef.current = {
      target: 'pet',
      offsetX: room.petX - pointerX,
      offsetY: room.petY - pointerY,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = draggingRef.current;
    if (!drag || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100 + drag.offsetX;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100 + drag.offsetY;
    const x = Math.max(6, Math.min(94, rawX));
    const y = Math.max(14, Math.min(92, rawY));

    if (drag.target === 'pet') {
      onUpdateRoom((prev) => ({ ...prev, petX: x, petY: y }));
    } else if (drag.id) {
      const targetId = drag.id;
      onUpdateRoom((prev) => ({
        ...prev,
        items: prev.items.map((it) =>
          it.id === targetId ? { ...it, x, y } : it
        ),
      }));
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const handleAddFurniture = (kind: FurnitureKind) => {
    const meta = FURNITURE_CATALOG.find((c) => c.kind === kind);
    if (!meta) return;
    const maxZ = room.items.reduce((m, it) => Math.max(m, it.zIndex), 0);
    const id = `furn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const y = meta.category === 'wall' ? 30 : meta.kind === 'rug' ? 80 : 68;
    const newItem: RoomFurnitureItem = {
      id,
      kind,
      x: 44 + Math.round(Math.random() * 14),
      y,
      scale: meta.defaultScale,
      flipX: false,
      color: meta.defaultColor,
      zIndex: kind === 'rug' ? 2 : maxZ + 1,
    };
    onUpdateRoom((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
    setEditMode(true);
    setSelectedId(id);
  };

  const updateSelected = (patch: Partial<RoomFurnitureItem>) => {
    if (!selectedId) return;
    onUpdateRoom((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === selectedId ? { ...it, ...patch } : it)),
    }));
  };

  const handleShiftLayer = (dir: 'up' | 'down') => {
    if (!selectedItem) return;
    const sorted = [...room.items].sort((a, b) => a.zIndex - b.zIndex);
    const idx = sorted.findIndex((i) => i.id === selectedItem.id);
    if (idx === -1) return;
    const swapIdx = dir === 'up' ? idx + 1 : idx - 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const next = [...sorted];
    const tmp = next[idx];
    next[idx] = next[swapIdx];
    next[swapIdx] = tmp;
    const reindexed = next.map((it, i) => ({ ...it, zIndex: i + 1 }));
    onUpdateRoom((prev) => ({ ...prev, items: reindexed }));
  };

  const handleDuplicate = () => {
    if (!selectedItem) return;
    const maxZ = room.items.reduce((m, it) => Math.max(m, it.zIndex), 0);
    const id = `furn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const copy: RoomFurnitureItem = {
      ...selectedItem,
      id,
      x: Math.min(92, selectedItem.x + 6),
      y: Math.min(90, selectedItem.y + 3),
      zIndex: maxZ + 1,
    };
    onUpdateRoom((prev) => ({ ...prev, items: [...prev.items, copy] }));
    setSelectedId(id);
  };

  const handleDelete = () => {
    if (!selectedId) return;
    onUpdateRoom((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== selectedId),
    }));
    setSelectedId(null);
  };

  return (
    <div className="space-y-5">
      {/* Top control strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-ink">
            Уютная комната
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            {editMode
              ? 'Перетаскивайте мебель и питомца. Нажмите на предмет, чтобы изменить размер, цвет или убрать его.'
              : 'Режим просмотра — нажмите на питомца, чтобы погладить его.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateRoom((prev) => ({
                ...prev,
                lighting: prev.lighting === 'day' ? 'evening' : 'day',
              }))
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            {room.lighting === 'day' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber" />
                День
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-amber" />
                Вечер
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditMode((v) => !v);
              setSelectedId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              editMode
                ? 'bg-sage text-white hover:bg-sage-hover'
                : 'border border-hairline bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            <Move className="w-3.5 h-3.5" />
            {editMode ? 'Режим расстановки' : 'Расставить мебель'}
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              onResetRoom();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-hairline bg-surface text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer"
            title="Вернуть стартовую комнату"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Сброс
          </button>
        </div>
      </div>

      {/* Interactive Room Stage */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[540px] rounded-2xl border border-hairline overflow-hidden select-none touch-none shadow-xs bg-gradient-to-b ${wallPreset.css}`}
      >
        {/* Subtle wall trim / wainscoting line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[56%] h-[4px]"
          style={{ backgroundColor: wallPreset.trim }}
        />

        {/* Floor plane */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[56.5%]"
          style={{
            backgroundColor: floorPreset.bg,
            backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 62px, ${floorPreset.stripe} 62px, ${floorPreset.stripe} 64px), linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0) 20%)`,
          }}
        />

        {/* Subtle evening tint overlay */}
        {isEvening && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#1B2436]/22 mix-blend-multiply"
          />
        )}

        {/* Placed Furniture */}
        {sortedItems.map((item) => {
          const baseSize = ITEM_SIZES[item.kind];
          const isSelected = editMode && selectedId === item.id;
          return (
            <div
              key={item.id}
              onPointerDown={(e) => handleItemPointerDown(e, item)}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                width: `${(baseSize.w / 960) * 100 * item.scale}%`,
                zIndex: item.zIndex,
                transform: `translate(-50%, -50%) scaleX(${item.flipX ? -1 : 1})`,
              }}
              className={`absolute transition-shadow ${
                editMode ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
              } ${
                isSelected
                  ? 'ring-2 ring-sage ring-offset-2 ring-offset-transparent rounded-xl'
                  : editMode
                    ? 'hover:ring-1 hover:ring-sage/50 rounded-xl'
                    : ''
              }`}
              role={editMode ? 'button' : undefined}
              aria-label={FURNITURE_CATALOG.find((c) => c.kind === item.kind)?.name}
            >
              <FurnitureArt
                kind={item.kind}
                color={item.color}
                isEvening={isEvening}
              />
            </div>
          );
        })}

        {/* Animated Chibi Pet living in the room */}
        <div
          onPointerDown={handlePetPointerDown}
          style={{
            left: `${room.petX}%`,
            top: `${room.petY}%`,
            width: '15.5%',
            minWidth: '82px',
            maxWidth: '156px',
            zIndex: 50,
            transform: 'translate(-50%, -50%)',
          }}
          className={`absolute flex items-center justify-center ${
            editMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
          }`}
        >
          {/* Soft floor shadow under pet */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[66%] h-3 rounded-full bg-black/20 blur-[3px]"
          />
          {/* Subtle warm aura behind pet in evening mode so sticker art stays bright */}
          {isEvening && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-1 rounded-full bg-[#FAF2E2]/80 blur-[10px]"
            />
          )}
          <PetPortrait
            species={state.pet.species}
            equippedAccessories={state.pet.equippedAccessories}
            equippedCostume={state.pet.equippedCostume}
            isKnitting={state.timer.isRunning}
            isDrowsy={isDrowsy}
            isTurtle={state.timer.turtleMode}
            interactive={!editMode}
            bare
            size="lg"
            className="!w-full !h-auto aspect-square"
          />
        </div>
      </div>

      {/* Selected furniture editor toolbar */}
      {editMode && selectedItem && selectedMeta && (
        <div className="rounded-2xl border border-sage/40 bg-surface p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="block text-[11px] font-medium text-ink-muted">
                Выбрано
              </span>
              <span className="text-sm font-semibold text-ink">
                {selectedMeta.name}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {selectedMeta.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateSelected({ color: c })}
                  aria-label={`Цвет ${c}`}
                  className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                    selectedItem.color === c
                      ? 'border-ink scale-110'
                      : 'border-white/80 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() =>
                  updateSelected({
                    scale: Math.max(0.6, Math.round((selectedItem.scale - 0.1) * 10) / 10),
                  })
                }
                aria-label="Уменьшить"
                className="w-8 h-8 rounded-lg border border-hairline flex items-center justify-center text-ink hover:bg-surface-muted cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono w-10 text-center tabular-nums text-ink">
                {Math.round(selectedItem.scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  updateSelected({
                    scale: Math.min(1.6, Math.round((selectedItem.scale + 0.1) * 10) / 10),
                  })
                }
                aria-label="Увеличить"
                className="w-8 h-8 rounded-lg border border-hairline flex items-center justify-center text-ink hover:bg-surface-muted cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateSelected({ flipX: !selectedItem.flipX })}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-hairline text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
              title="Отразить по горизонтали"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              Отразить
            </button>
            <button
              type="button"
              onClick={() => handleShiftLayer('down')}
              className="p-2 rounded-lg border border-hairline text-ink hover:bg-surface-muted cursor-pointer"
              title="Переместить назад"
              aria-label="Переместить назад"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleShiftLayer('up')}
              className="p-2 rounded-lg border border-hairline text-ink hover:bg-surface-muted cursor-pointer"
              title="Переместить вперёд"
              aria-label="Переместить вперёд"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDuplicate}
              className="p-2 rounded-lg border border-hairline text-ink hover:bg-surface-muted cursor-pointer"
              title="Дублировать предмет"
              aria-label="Дублировать предмет"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-rust/40 text-xs font-medium text-rust hover:bg-rust/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Удалить
            </button>
          </div>
        </div>
      )}

      {/* Room Palette & Add Furniture Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Walls & Floor */}
        <div className="lg:col-span-4 rounded-2xl border border-hairline bg-surface p-5 space-y-4">
          <h4 className="font-display text-lg font-semibold text-ink">
            Стены и пол
          </h4>

          <div>
            <span className="block text-xs text-ink-muted mb-2">Цвет стен</span>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(ROOM_WALL_PRESETS) as RoomWallPreset[]).map((key) => {
                const p = ROOM_WALL_PRESETS[key];
                const active = room.wallPreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      onUpdateRoom((prev) => ({
                        ...prev,
                        wallPreset: key,
                        lighting: key === 'evening' ? 'evening' : prev.lighting,
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-sage bg-sage-soft text-sage'
                        : 'border-hairline bg-surface-alt text-ink hover:bg-surface-muted'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: p.swatch }}
                    />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs text-ink-muted mb-2">Пол</span>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(ROOM_FLOOR_PRESETS) as RoomFloorPreset[]).map((key) => {
                const p = ROOM_FLOOR_PRESETS[key];
                const active = room.floorPreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      onUpdateRoom((prev) => ({ ...prev, floorPreset: key }))
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-sage bg-sage-soft text-sage'
                        : 'border-hairline bg-surface-alt text-ink hover:bg-surface-muted'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: p.swatch }}
                    />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Furniture Catalog */}
        <div className="lg:col-span-8 rounded-2xl border border-hairline bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-lg font-semibold text-ink">
              Добавить мебель и декор
            </h4>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-surface-muted">
              {([
                ['all', 'Всё'],
                ['furniture', 'Мебель'],
                ['decor', 'Декор'],
                ['wall', 'Стены'],
              ] as const).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatalogCat(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    catalogCat === cat
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {filteredCatalog.map((item) => (
              <button
                key={item.kind}
                type="button"
                onClick={() => handleAddFurniture(item.kind)}
                className="group rounded-xl border border-hairline bg-surface-alt hover:border-sage hover:bg-sage-soft p-2.5 flex flex-col items-center gap-1.5 transition-colors cursor-pointer"
              >
                <div className="w-12 h-12 flex items-center justify-center transition-transform group-hover:scale-105">
                  <FurnitureArt
                    kind={item.kind}
                    color={item.defaultColor}
                    isEvening={false}
                  />
                </div>
                <span className="text-[11px] font-medium text-ink text-center leading-tight">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
