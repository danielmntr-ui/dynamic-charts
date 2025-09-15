import React, { useState, useEffect } from 'react';
import { Box, Typography, Button } from '@mui/material';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import ChartSettingsModal from '../ChartSettingsModal';
import DataGrid from '../DataGrid';
import Chart from '../Chart';
import { ReportSection } from './types';

// Quill editor modules config
const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    [{ 'align': [] }],
    ['clean']
  ],
};

// Custom classes for styling Quill
const quillClass = {
  titleEditor: 'title-editor',
  subtitleEditor: 'subtitle-editor',
  bodyEditor: 'body-editor'
};

// Add custom CSS styles to document for Quill editors
const injectQuillStyles = () => {
  const styleId = 'quill-custom-styles';
  
  // Only add styles once
  if (!document.getElementById(styleId)) {
    const styleElement = document.createElement('style');
    styleElement.id = styleId;
    styleElement.innerHTML = `
      .title-editor .ql-container,
      .subtitle-editor .ql-container,
      .body-editor .ql-container {
        font-family: "IBM Plex Mono", "Roboto Mono", monospace;
        color: #fff;
        border: none;
      }
      
      .title-editor .ql-toolbar,
      .subtitle-editor .ql-toolbar,
      .body-editor .ql-toolbar {
        border: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        background-color: #111;
      }
      
      .title-editor .ql-editor {
        font-size: 24px;
        color: #FF8F00;
        font-weight: bold;
        min-height: 80px;
      }
      
      .subtitle-editor .ql-editor {
        font-size: 18px;
        color: #B3B3B3;
        min-height: 80px;
      }
      
      .body-editor .ql-editor {
        min-height: 120px;
        color: #FFFFFF;
      }
      
      .ql-snow .ql-picker {
        color: #ccc;
      }
      
      .ql-snow .ql-stroke {
        stroke: #ccc;
      }
      
      .ql-snow .ql-fill {
        fill: #ccc;
      }
      
      .ql-toolbar.ql-snow .ql-picker.ql-expanded .ql-picker-options {
        background-color: #333;
        border-color: #444;
      }
      
      .ql-snow .ql-tooltip {
        background-color: #333;
        color: #fff;
        border-color: #444;
      }
      
      .ql-container.ql-snow,
      .ql-toolbar.ql-snow {
        border-color: rgba(255, 255, 255, 0.1);
      }
      
      .quill {
        background-color: #222;
        border-radius: 4px;
        margin-bottom: 16px;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
    `;
    document.head.appendChild(styleElement);
  }
};

interface ReportSectionContentProps {
  section: ReportSection;
  data: any[];
  onChartCreate: (config: any) => void;
}

const ReportSectionContent: React.FC<ReportSectionContentProps> = ({
  section,
  data,
  onChartCreate
}) => {
  const [content, setContent] = useState<any>(section.content);
  const [chartModalOpen, setChartModalOpen] = useState<boolean>(false);

  // Inject custom styles for Quill editors on component mount
  useEffect(() => {
    injectQuillStyles();
  }, []);

  // Update section.content whenever content state changes
  useEffect(() => {
    section.content = content;
  }, [content, section]);

  switch (section.type) {
    case 'title':
      return (
        <ReactQuill
          value={content || ''}
          onChange={setContent}
          placeholder="Enter title..."
          modules={{
            toolbar: [
              ['bold', 'italic', 'underline'],
              [{ 'color': [] }],
              [{ 'align': [] }],
            ]
          }}
          theme="snow"
          className={quillClass.titleEditor}
        />
      );

    case 'subtitle':
      return (
        <ReactQuill
          value={content || ''}
          onChange={setContent}
          placeholder="Enter subtitle..."
          modules={{
            toolbar: [
              ['bold', 'italic', 'underline'],
              [{ 'color': [] }],
              [{ 'align': [] }],
            ]
          }}
          theme="snow"
          className={quillClass.subtitleEditor}
        />
      );

    case 'body':
      return (
        <ReactQuill
          value={content || ''}
          onChange={setContent}
          placeholder="Enter body text..."
          modules={quillModules}
          theme="snow"
          className={quillClass.bodyEditor}
        />
      );

    case 'grid':
      return (
        <Box sx={{ height: 400 }}>
          <DataGrid 
            data={data}
            onChartTypeSelect={() => {}} 
            activeFilters={[]}
            onClearFilters={() => {}}
          />
        </Box>
      );

    case 'chart':
      return (
        <Box sx={{ height: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: content ? 'flex-start' : 'center' }}>
          {content ? (
            <Chart 
              config={content} 
              data={data} 
              onClose={() => setContent(null)} 
              id={`chart-${section.id}`}
            />
          ) : (
            <Box sx={{ textAlign: 'center' }}>
              <Typography sx={{ color: '#B3B3B3', mb: 2 }}>
                Click below to configure a chart for this section
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => setChartModalOpen(true)}
                sx={{ 
                  bgcolor: '#FF8F00', 
                  '&:hover': { bgcolor: '#FF6F00' } 
                }}
              >
                Configure Chart
              </Button>
              
              <ChartSettingsModal
                open={chartModalOpen}
                onClose={() => setChartModalOpen(false)}
                onApply={(config) => {
                  setContent(config);
                  onChartCreate(config);
                  setChartModalOpen(false);
                }}
                data={data}
                chartType="bar"
                useSelectedRowsOnly={false}
                dataFields={data.length > 0 ? Object.keys(data[0] || {}) : []}
              />
            </Box>
          )}
        </Box>
      );

    default:
      return null;
  }
};

export default ReportSectionContent; 