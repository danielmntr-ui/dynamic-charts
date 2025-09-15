import React, { useState, useRef } from 'react';
import { Box, Paper, Typography, IconButton, Drawer, Button, Tooltip, Divider } from '@mui/material';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableItem } from './SortableItem';
import ReportSectionContent from './ReportSectionContent';
import { 
  Title as TitleIcon,
  Subtitles as SubtitleIcon,
  TextFields as BodyIcon,
  GridOn as GridIcon,
  BarChart as ChartIcon,
  Close as CloseIcon,
  ChevronRight as ChevronRightIcon,
  ChevronLeft as ChevronLeftIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material';
import { generatePDF } from '../../utils/pdfExport';
import { ReportSection } from './types';

interface ReportGeneratorProps {
  data: any[];
  onClose: () => void;
  onChartCreate: (config: any) => void;
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({ data, onClose, onChartCreate }) => {
  const [sections, setSections] = useState<ReportSection[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const reportContainerRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sectionTypes = [
    { type: 'title', icon: <TitleIcon />, label: 'Title Section' },
    { type: 'subtitle', icon: <SubtitleIcon />, label: 'Subtitle Section' },
    { type: 'body', icon: <BodyIcon />, label: 'Body Text' },
    { type: 'grid', icon: <GridIcon />, label: 'Data Grid' },
    { type: 'chart', icon: <ChartIcon />, label: 'Chart' }
  ] as const;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setSections((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleAddSection = (type: ReportSection['type']) => {
    const newSection: ReportSection = {
      id: `section-${Date.now()}`,
      type,
      content: null
    };
    setSections([...sections, newSection]);
  };

  const handleExportPDF = async () => {
    try {
      setIsPdfGenerating(true);
      await generatePDF(sections, data);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <Box sx={{ 
      height: '100vh', 
      display: 'flex', 
      bgcolor: '#000000'
    }}>
      {/* Main Builder Area */}
      <Box sx={{ 
        flex: 1, 
        p: 2, 
        overflowY: 'auto',
        transition: 'margin 0.3s ease-in-out',
        marginRight: drawerOpen ? '280px' : '0'
      }} ref={reportContainerRef}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          mb: 2,
          alignItems: 'center'
        }}>
          <Typography variant="h5" sx={{ color: '#FF8F00' }}>
            Report Builder
          </Typography>
          <Box>
            <Tooltip title="Toggle section panel">
              <IconButton 
                onClick={toggleDrawer}
                sx={{ color: '#B3B3B3', mr: 1 }}
              >
                {drawerOpen ? <ChevronRightIcon /> : <ChevronLeftIcon />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Export as PDF">
              <IconButton 
                onClick={handleExportPDF}
                sx={{ color: '#B3B3B3', mr: 1 }}
                disabled={sections.length === 0 || isPdfGenerating}
              >
                <PdfIcon />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Close report builder">
              <IconButton 
                onClick={onClose}
                sx={{ color: '#B3B3B3' }}
              >
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sections.map(section => section.id)}
            strategy={verticalListSortingStrategy}
          >
            {sections.map((section) => (
              <SortableItem 
                key={section.id} 
                id={section.id}
              >
                <Paper
                  sx={{
                    mb: 2,
                    p: 2,
                    bgcolor: '#121212',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    position: 'relative'
                  }}
                >
                  <ReportSectionContent 
                    section={section}
                    data={data}
                    onChartCreate={onChartCreate}
                  />
                </Paper>
              </SortableItem>
            ))}
          </SortableContext>
        </DndContext>

        {sections.length === 0 && (
          <Box sx={{ 
            textAlign: 'center', 
            mt: 10, 
            p: 3, 
            border: '1px dashed rgba(255, 143, 0, 0.3)',
            borderRadius: '4px'
          }}>
            <Typography variant="h6" sx={{ color: '#FF8F00', mb: 2 }}>
              Your report is empty
            </Typography>
            <Typography sx={{ color: '#B3B3B3', mb: 3 }}>
              Use the panel on the right to add sections to your report
            </Typography>
            {!drawerOpen && (
              <Button 
                variant="outlined" 
                onClick={toggleDrawer}
                sx={{ 
                  borderColor: '#FF8F00', 
                  color: '#FF8F00',
                  '&:hover': {
                    borderColor: '#FF6F00',
                    backgroundColor: 'rgba(255, 143, 0, 0.1)'
                  }
                }}
              >
                Open sections panel
              </Button>
            )}
          </Box>
        )}
      </Box>

      {/* Section Palette Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        variant="persistent"
        PaperProps={{
          sx: {
            width: 280,
            bgcolor: '#121212',
            borderLeft: '1px solid rgba(255, 255, 255, 0.05)',
            overflow: 'hidden',
            transition: 'width 0.3s ease'
          }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ color: '#FF8F00' }}>
              Available Sections
            </Typography>
            <IconButton 
              onClick={toggleDrawer}
              size="small"
              sx={{ color: '#B3B3B3' }}
            >
              <ChevronRightIcon />
            </IconButton>
          </Box>
          <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', mb: 2 }} />
          <Box sx={{ display: 'grid', gap: 2 }}>
            {sectionTypes.map((sectionType) => (
              <Paper
                key={sectionType.type}
                onClick={() => handleAddSection(sectionType.type)}
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  bgcolor: '#000000',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  '&:hover': {
                    bgcolor: 'rgba(255, 143, 0, 0.1)',
                  }
                }}
              >
                <Box sx={{ color: '#FF8F00' }}>
                  {sectionType.icon}
                </Box>
                <Typography sx={{ color: '#B3B3B3' }}>
                  {sectionType.label}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
};

export default ReportGenerator; 