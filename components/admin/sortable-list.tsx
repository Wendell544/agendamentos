// components/admin/sortable-list.tsx
"use client";

/**
 * Lista que muda de ordem arrastando (mouse, dedo ou teclado).
 * Teclado: foque a alça, aperte espaço, use as setas e aperte espaço de novo.
 */
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils";

type SortableListProps<T extends { id: string }> = {
  items: T[];
  onReorder: (items: T[]) => void;
  renderItem: (item: T, handle: React.ReactNode, index: number) => React.ReactNode;
  /** "list" = um embaixo do outro; "grid" = grade de fotos. */
  layout?: "list" | "grid";
  className?: string;
  itemClassName?: string;
  /** Nome de cada item para leitores de tela (ex.: "seção"). */
  itemName?: string;
  disabled?: boolean;
};

function announcements(itemName: string, ids: string[]): Announcements {
  const position = (id: string | number | undefined) => {
    const index = ids.indexOf(String(id));
    return index >= 0 ? `posição ${index + 1} de ${ids.length}` : "fora da lista";
  };
  return {
    onDragStart: ({ active }) =>
      `Você pegou ${itemName} na ${position(active.id)}. Use as setas para mover e espaço para soltar.`,
    onDragOver: ({ over }) => (over ? `Movendo para a ${position(over.id)}.` : "Fora da lista."),
    onDragEnd: ({ over }) => (over ? `Solto na ${position(over.id)}.` : "Solto."),
    onDragCancel: () => "Movimento cancelado. A ordem não mudou.",
  };
}

export function SortableList<T extends { id: string }>({
  items,
  onReorder,
  renderItem,
  layout = "list",
  className,
  itemClassName,
  itemName = "item",
  disabled,
}: SortableListProps<T>) {
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((item) => item.id === active.id);
    const to = items.findIndex((item) => item.id === over.id);
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(items, from, to));
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: announcements(itemName, items.map((item) => item.id)),
        screenReaderInstructions: {
          draggable:
            "Para mudar a ordem, aperte espaço ou enter, use as setas do teclado e aperte espaço de novo para soltar. Esc cancela.",
        },
      }}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy}
        disabled={disabled}
      >
        <ul className={className}>
          {items.map((item, index) => (
            <SortableItem key={item.id} id={item.id} className={itemClassName} disabled={disabled}>
              {(handle) => renderItem(item, handle, index)}
            </SortableItem>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableItem({
  id,
  className,
  disabled,
  children,
}: {
  id: string;
  className?: string;
  disabled?: boolean;
  children: (handle: React.ReactNode) => React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  });

  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label="Arrastar para mudar a ordem"
      disabled={disabled}
      className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
    >
      <GripVertical className="size-4" aria-hidden="true" />
    </button>
  );

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("relative", isDragging && "z-20 opacity-90 shadow-lg", className)}
    >
      {children(handle)}
    </li>
  );
}
