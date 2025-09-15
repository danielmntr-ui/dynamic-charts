import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Paper, IconButton, Box, Typography } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import CloseIcon from '@mui/icons-material/Close';
import { Resizable } from 're-resizable';

interface DraggableWidgetProps {
  id: string;
  title: string;
  children: React.ReactNode;
  onRemove?: () => void;
  defaultSize?: { width: string | number; height: string | number };
}

export const DraggableWidget: React.FC<DraggableWidgetProps> = ({
  id,
  title,
  children,
  onRemove,
  defaultSize = { width: '100%', height: 400 },
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Resizable
      defaultSize={defaultSize}
      minHeight={200}
      maxHeight={800}
      enable={{
        top: true,
        right: true,
        bottom: true,
        left: true,
        topRight: true,
        bottomRight: true,
        bottomLeft: true,
        topLeft: true,
      }}
      style={{ margin: '8px' }}
    >
      <Paper
        ref={setNodeRef}
        style={style}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          '&:hover .widget-actions': {
            opacity: 1,
          },
        }}
      >
        <Box
          sx={{
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              cursor: 'move',
            }}
            {...attributes}
            {...listeners}
          >
            <DragIndicatorIcon fontSize="small" />
            <Typography variant="subtitle1">{title}</Typography>
          </Box>
          {onRemove && (
            <IconButton
              size="small"
              onClick={onRemove}
              sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
        <Box sx={{ 
          flex: 1, 
          overflow: 'auto',
          p: 1,
          minHeight: 0, // Important for proper scrolling
          '& > *': { // Ensure child components take full height
            height: '100%',
            width: '100%'
          }
        }}>
          {children}
        </Box>
      </Paper>
    </Resizable>
  );
}; 