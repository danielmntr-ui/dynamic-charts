import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, IconButton } from '@mui/material';
import { DragIndicator as DragHandle } from '@mui/icons-material';

interface SortableItemProps {
  id: string;
  children: React.ReactNode;
}

export function SortableItem({ id, children }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const,
    zIndex: isDragging ? 1000 : 1
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Box 
        sx={{ 
          position: 'relative', 
          border: isDragging ? '2px dashed #FF8F00' : 'none',
          borderRadius: '4px',
        }}
      >
        <Box sx={{ 
          position: 'absolute', 
          left: -32, 
          top: '50%', 
          transform: 'translateY(-50%)',
          visibility: isDragging ? 'hidden' : 'visible',
          zIndex: 10
        }}>
          <IconButton
            {...attributes}
            {...listeners}
            size="small"
            sx={{ 
              cursor: 'grab', 
              color: '#FF8F00',
              '&:hover': {
                backgroundColor: 'rgba(255, 143, 0, 0.1)'
              }
            }}
            aria-label="Drag to reorder"
          >
            <DragHandle />
          </IconButton>
        </Box>
        {children}
      </Box>
    </div>
  );
} 