import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  IconButton,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  ListItemSecondaryAction,
  Grid,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ImageIcon from '@mui/icons-material/Image';
import BarChartIcon from '@mui/icons-material/BarChart';
import RemoveIcon from '@mui/icons-material/Remove';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface Page {
  id: string;
  title: string;
  sections: Section[];
}

interface Section {
  id: string;
  type: 'heading' | 'text' | 'image' | 'chart' | 'grid';
  content: string | React.ReactNode;
}

interface Widget {
  id: string;
  type: 'grid' | 'chart';
  title: string;
  component: React.ReactNode;
}

interface PDFExporterProps {
  widgets: {
    id: string;
    type: 'grid' | 'chart';
    title: string;
    component: React.ReactNode;
  }[];
}

export const PDFExporter: React.FC<PDFExporterProps> = ({ widgets }) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pages, setPages] = useState<Page[]>([
    { id: '1', title: 'Page 1', sections: [] }
  ]);
  const [zoom, setZoom] = useState(100);
  const [selectedPage, setSelectedPage] = useState<string>('1');
  const [visiblePageNumber, setVisiblePageNumber] = useState(1);
  const previewRef = useRef<HTMLDivElement>(null);

  // Track scroll position and update visible page number
  useEffect(() => {
    const handleScroll = () => {
      if (!previewRef.current) return;
      
      const container = previewRef.current;
      const pageHeight = container.clientHeight;
      const scrollPosition = container.scrollTop;
      const currentPage = Math.floor(scrollPosition / pageHeight) + 1;
      
      setVisiblePageNumber(currentPage);
    };

    const previewContainer = previewRef.current;
    if (previewContainer) {
      previewContainer.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (previewContainer) {
        previewContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  const handleAddPage = () => {
    const newPage = {
      id: Date.now().toString(),
      title: `Page ${pages.length + 1}`,
      sections: []
    };
    setPages([...pages, newPage]);
  };

  const handleDeletePage = (pageId: string) => {
    if (pages.length > 1) {
      setPages(pages.filter(page => page.id !== pageId));
      if (selectedPage === pageId) {
        setSelectedPage(pages[0].id);
      }
    }
  };

  const handleUpdateSectionContent = (sectionId: string, content: string) => {
    const updatedPages = pages.map(page =>
      page.id === selectedPage
        ? {
            ...page,
            sections: page.sections.map(section =>
              section.id === sectionId
                ? { ...section, content }
                : section
            ),
          }
        : page
    );
    setPages(updatedPages);
  };

  const handleDeleteSection = (sectionId: string) => {
    const updatedPages = pages.map(page =>
      page.id === selectedPage
        ? {
            ...page,
            sections: page.sections.filter(section => section.id !== sectionId),
          }
        : page
    );
    setPages(updatedPages);
  };

  const handleAddSection = (type: Section['type']) => {
    const page = pages.find(p => p.id === selectedPage);
    if (page) {
      const newSection: Section = {
        id: Date.now().toString(),
        type,
        content: type === 'heading' ? 'New Heading' : type === 'text' ? 'New text block' : ''
      };
      const updatedPages = pages.map(p =>
        p.id === selectedPage
          ? { ...p, sections: [...p.sections, newSection] }
          : p
      );
      setPages(updatedPages);
    }
  };

  const handleAddWidget = (widget: Widget) => {
    const page = pages.find(p => p.id === selectedPage);
    if (page) {
      const newSection: Section = {
        id: Date.now().toString(),
        type: widget.type,
        content: widget.component
      };
      const updatedPages = pages.map(p =>
        p.id === selectedPage
          ? { ...p, sections: [...p.sections, newSection] }
          : p
      );
      setPages(updatedPages);
    }
  };

  const handleGeneratePDF = async () => {
    try {
      // Use A4 dimensions
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const pageElement = document.getElementById(`pdf-page-${page.id}`);
        if (!pageElement) continue;

        const canvas = await html2canvas(pageElement, {
          scale: 2, // Higher scale for better quality
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        });

        // Calculate dimensions
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 10; // 10mm margins
        const usableWidth = pageWidth - (2 * margin);
        const usableHeight = pageHeight - (2 * margin);

        // Calculate scaling to fit within the usable area while maintaining aspect ratio
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(usableWidth / imgWidth, usableHeight / imgHeight);
        const scaledWidth = imgWidth * ratio;
        const scaledHeight = imgHeight * ratio;

        // Center the image on the page
        const x = margin + (usableWidth - scaledWidth) / 2;
        const y = margin + (usableHeight - scaledHeight) / 2;

        const imgData = canvas.toDataURL('image/png', 1.0);
        pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight);

        // Add new page if not the last page
        if (i < pages.length - 1) {
          pdf.addPage();
        }
      }

      pdf.save(`${title || 'export'}.pdf`);
      setOpen(false);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <>
      <Button 
        variant="contained" 
        onClick={() => setOpen(true)} 
        sx={{ 
          bgcolor: '#f5a623',
          color: 'common.black',
          '&:hover': {
            bgcolor: '#d48c1f',
          },
        }}
      >
        Export PDF
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            backgroundImage: 'none',
            minHeight: '80vh',
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle sx={{ 
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider'
        }}>
          PDF Export Settings
        </DialogTitle>
        <DialogContent sx={{ 
          p: 0,
          display: 'flex',
          gap: 0,
          bgcolor: 'background.paper'
        }}>
          <Box sx={{ 
            width: 300,
            borderRight: 1,
            borderColor: 'divider',
            p: 2,
            bgcolor: 'background.paper',
            overflowY: 'auto'
          }}>
            <Typography variant="subtitle1" sx={{ color: 'text.primary' }}>Report Title</Typography>
            <TextField
              fullWidth
              placeholder="Enter report title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              margin="normal"
              size="small"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'divider',
                  },
                  '&:hover fieldset': {
                    borderColor: 'primary.main',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'primary.main',
                  },
                  '& input': {
                    color: 'text.primary',
                  },
                },
              }}
            />

            <Typography variant="subtitle1" sx={{ mt: 2, color: 'text.primary' }}>Description</Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Add report description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              margin="normal"
              size="small"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'divider',
                  },
                  '&:hover fieldset': {
                    borderColor: 'primary.main',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'primary.main',
                  },
                  '& textarea': {
                    color: 'text.primary',
                  },
                },
              }}
            />

            <Typography variant="subtitle1" sx={{ mt: 2, color: 'text.primary' }}>Pages</Typography>
            <List sx={{ 
              mt: 1,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: 1
            }}>
              {pages.map((page) => (
                <ListItemButton
                  key={page.id}
                  onClick={() => setSelectedPage(page.id)}
                  selected={selectedPage === page.id}
                  sx={{
                    '&.Mui-selected': {
                      bgcolor: 'action.selected',
                      '&:hover': {
                        bgcolor: 'action.selected',
                      },
                    },
                  }}
                >
                  <ListItemText 
                    primary={page.title}
                    sx={{ color: 'text.primary' }}
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      size="small"
                      onClick={() => handleDeletePage(page.id)}
                      disabled={pages.length === 1}
                      sx={{ color: 'text.secondary' }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItemButton>
              ))}
            </List>
            <Button
              startIcon={<AddIcon />}
              onClick={handleAddPage}
              fullWidth
              variant="outlined"
              size="small"
              sx={{ 
                mt: 1,
                borderColor: 'primary.main',
                color: 'primary.main',
                '&:hover': {
                  borderColor: 'primary.light',
                  bgcolor: 'action.hover',
                },
              }}
            >
              Add Page
            </Button>

            <Typography variant="subtitle1" sx={{ mt: 2, color: 'text.primary' }}>Add Content</Typography>
            <Grid container spacing={1} sx={{ mt: 0.5 }}>
              <Grid item xs={6}>
                <Button
                  variant="outlined"
                  startIcon={<TextFieldsIcon />}
                  onClick={() => handleAddSection('heading')}
                  fullWidth
                  size="small"
                  sx={{ 
                    borderColor: '#f5a623',
                    color: '#f5a623',
                    '&:hover': {
                      borderColor: '#f5a623',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  Heading
                </Button>
              </Grid>
              <Grid item xs={6}>
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => handleAddSection('text')}
                  fullWidth
                  size="small"
                  sx={{ 
                    borderColor: '#f5a623',
                    color: '#f5a623',
                    '&:hover': {
                      borderColor: '#f5a623',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  Text Block
                </Button>
              </Grid>
              <Grid item xs={6}>
                <Button
                  variant="outlined"
                  startIcon={<ImageIcon />}
                  onClick={() => handleAddSection('image')}
                  fullWidth
                  size="small"
                  sx={{ 
                    borderColor: '#f5a623',
                    color: '#f5a623',
                    '&:hover': {
                      borderColor: '#f5a623',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  Image
                </Button>
              </Grid>
              <Grid item xs={6}>
                <Button
                  variant="outlined"
                  startIcon={<BarChartIcon />}
                  onClick={() => handleAddSection('chart')}
                  fullWidth
                  size="small"
                  sx={{ 
                    borderColor: '#f5a623',
                    color: '#f5a623',
                    '&:hover': {
                      borderColor: '#f5a623',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  Chart
                </Button>
              </Grid>
            </Grid>

            <Typography variant="subtitle1" sx={{ mt: 2, color: 'text.primary' }}>Workspace Widgets</Typography>
            <List sx={{ 
              mt: 1,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: 1
            }}>
              {widgets.map((widget) => (
                <ListItemButton
                  key={widget.id}
                  onClick={() => handleAddWidget(widget)}
                  sx={{
                    '&:hover': {
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  <ListItemText 
                    primary={widget.title}
                    secondary={widget.type === 'grid' ? 'Grid Widget' : 'Chart Widget'}
                    sx={{ 
                      '& .MuiListItemText-primary': { color: 'text.primary' },
                      '& .MuiListItemText-secondary': { color: 'text.secondary' },
                    }}
                  />
                </ListItemButton>
              ))}
            </List>
          </Box>

          <Box sx={{ 
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.default',
            p: 2,
            position: 'relative'
          }}>
            <Box sx={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2
            }}>
              <Typography variant="h6" sx={{ color: 'text.primary' }}>Preview</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ color: 'text.secondary' }}>
                  Page {visiblePageNumber} of {pages.length}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => setZoom(Math.max(50, zoom - 10))}
                  sx={{ color: 'text.secondary' }}
                >
                  <RemoveIcon />
                </IconButton>
                <Typography sx={{ color: 'text.primary' }}>{zoom}%</Typography>
                <IconButton
                  size="small"
                  onClick={() => setZoom(Math.min(200, zoom + 10))}
                  sx={{ color: 'text.secondary' }}
                >
                  <AddIcon />
                </IconButton>
              </Box>
            </Box>

            <Box 
              ref={previewRef}
              id="pdf-content"
              sx={{ 
                flex: 1,
                overflow: 'auto',
                position: 'relative'
              }}
            >
              {pages.map((page, index) => (
                <Paper
                  key={page.id}
                  id={`pdf-page-${page.id}`}
                  sx={{
                    bgcolor: '#ffffff',
                    p: 3,
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: 'top center',
                    width: '210mm',
                    height: '297mm', // A4 height
                    margin: '20px auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                    position: 'relative',
                    '&:first-of-type': {
                      marginTop: 0
                    },
                    '&:last-of-type': {
                      marginBottom: 0
                    }
                  }}
                >
                  {index === 0 && (
                    <>
                      <Typography variant="h4" sx={{ color: '#000000', mb: 2 }}>
                        {title || 'Untitled Report'}
                      </Typography>
                      
                      {description && (
                        <Typography variant="body1" sx={{ color: '#666666', mb: 3 }}>
                          {description}
                        </Typography>
                      )}
                    </>
                  )}

                  {page.sections.map((section) => (
                    <Box
                      key={section.id}
                      sx={{
                        position: 'relative',
                        p: 2,
                        border: '1px dashed',
                        borderColor: 'divider',
                        borderRadius: 1,
                        '&:hover': {
                          '& .section-actions': {
                            opacity: 1,
                          },
                        },
                      }}
                    >
                      <Box
                        className="section-actions"
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          opacity: 0,
                          transition: 'opacity 0.2s',
                          bgcolor: 'background.paper',
                          borderRadius: 1,
                          boxShadow: 1,
                          zIndex: 1,
                        }}
                      >
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteSection(section.id)}
                          sx={{ color: 'error.main' }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>

                      {section.type === 'heading' && (
                        <TextField
                          fullWidth
                          variant="standard"
                          value={section.content}
                          onChange={(e) => handleUpdateSectionContent(section.id, e.target.value)}
                          sx={{
                            '& input': { fontSize: '1.5rem', fontWeight: 'bold', color: '#000000' },
                          }}
                        />
                      )}

                      {section.type === 'text' && (
                        <TextField
                          fullWidth
                          multiline
                          variant="standard"
                          value={section.content}
                          onChange={(e) => handleUpdateSectionContent(section.id, e.target.value)}
                          sx={{
                            '& textarea': { color: '#000000' },
                          }}
                        />
                      )}

                      {section.type === 'image' && (
                        <Box
                          sx={{
                            height: 200,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: '#f5f5f5',
                            borderRadius: 1,
                            color: '#666666',
                          }}
                        >
                          <Typography>Drop image here</Typography>
                        </Box>
                      )}

                      {(section.type === 'chart' || section.type === 'grid') && (
                        <Box sx={{ 
                          height: '400px',
                          width: '100%',
                          overflow: 'hidden',
                          '& > *': {
                            width: '100%',
                            height: '100%',
                          },
                          '& .ag-root-wrapper, & .ag-theme-material': {
                            width: '100%',
                            height: '100%',
                            overflow: 'hidden',
                          },
                          '& .ag-header': {
                            minHeight: '40px',
                          },
                          '& .ag-center-cols-clipper, & .ag-center-cols-container': {
                            minHeight: 'auto !important',
                          }
                        }}>
                          {section.content}
                        </Box>
                      )}
                    </Box>
                  ))}

                  <Typography
                    sx={{
                      position: 'absolute',
                      bottom: '10mm',
                      right: '10mm',
                      color: '#666666',
                      fontSize: '10pt'
                    }}
                  >
                    Page {index + 1} of {pages.length}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          p: 2,
          bgcolor: 'background.paper',
          borderTop: 1,
          borderColor: 'divider'
        }}>
          <Button 
            onClick={() => setOpen(false)}
            sx={{ 
              color: 'text.secondary',
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGeneratePDF}
            variant="contained"
            sx={{ 
              bgcolor: '#f5a623',
              color: 'common.black',
              '&:hover': {
                bgcolor: '#d48c1f',
              },
            }}
          >
            Generate PDF
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}; 