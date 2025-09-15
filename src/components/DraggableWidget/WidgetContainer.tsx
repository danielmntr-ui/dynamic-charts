import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { Box } from '@mui/material';
import { DraggableWidget } from './DraggableWidget';

export interface Widget {
  id: string;
  type: 'chart' | 'grid';
  title: string;
  component: React.ReactNode;
}

interface WidgetContainerProps {
  widgets: Widget[];
  onWidgetsChange?: (widgets: Widget[]) => void;
  onRemoveWidget?: (id: string) => void;
}

export const WidgetContainer: React.FC<WidgetContainerProps> = ({
  widgets,
  onWidgetsChange,
  onRemoveWidget,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: (event) => ({
        x: (event as any).clientX,
        y: (event as any).clientY,
      }),
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = widgets.findIndex((w) => w.id === active.id);
      const newIndex = widgets.findIndex((w) => w.id === over.id);
      const newWidgets = arrayMove(widgets, oldIndex, newIndex);
      onWidgetsChange?.(newWidgets);
    }
  };

  return (
    <Box sx={{ 
      width: '100%', 
      height: '100%',
      p: 2,
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
      gap: 2,
      overflow: 'auto'
    }}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={widgets.map((w) => w.id)}
          strategy={rectSortingStrategy}
        >
          {widgets.map((widget) => (
            <DraggableWidget
              key={widget.id}
              id={widget.id}
              title={widget.title}
              onRemove={() => onRemoveWidget?.(widget.id)}
              defaultSize={{ width: '100%', height: widget.type === 'grid' ? 600 : 400 }}
            >
              {widget.component}
            </DraggableWidget>
          ))}
        </SortableContext>
      </DndContext>
    </Box>
  );
}; 