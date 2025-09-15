import { jsPDF } from 'jspdf';
import 'jspdf-autotable'; // This adds autoTable to the jsPDF prototype
import html2canvas from 'html2canvas';
import { ReportSection } from '../components/ReportGenerator/types';

// Ensure proper type definition for autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
    lastAutoTable: { finalY: number };
  }
}

export const generatePDF = async (sections: ReportSection[], data: any[]) => {
  try {
    // Create a new document
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      putOnlyUsedFonts: true,
      compress: true,
    });
    
    // Basic check if autoTable is available
    if (typeof doc.autoTable !== 'function') {
      console.error('autoTable is not available. Attempting to continue without it.');
    }
    
    let yOffset = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - 40; // 20mm margins on each side

    // Add report title at the top
    doc.setTextColor(255, 143, 0);
    doc.setFontSize(18);
    doc.text('Financial Data Analytics Report', pageWidth / 2, 10, { align: 'center' });

    // Process each section
    for (const section of sections) {
      switch (section.type) {
        case 'title':
          if (section.content) {
            // Extract text from HTML content if using rich text editor
            let titleText = section.content;
            if (typeof section.content === 'string' && section.content.includes('<')) {
              const tempDiv = document.createElement('div');
              tempDiv.innerHTML = section.content;
              titleText = tempDiv.textContent || tempDiv.innerText || '';
            }
            
            doc.setFontSize(24);
            doc.setTextColor(255, 143, 0);
            doc.text(titleText, 20, yOffset);
            yOffset += 15;
          }
          break;

        case 'subtitle':
          if (section.content) {
            // Extract text from HTML content if using rich text editor
            let subtitleText = section.content;
            if (typeof section.content === 'string' && section.content.includes('<')) {
              const tempDiv = document.createElement('div');
              tempDiv.innerHTML = section.content;
              subtitleText = tempDiv.textContent || tempDiv.innerText || '';
            }
            
            doc.setFontSize(18);
            doc.setTextColor(179, 179, 179);
            doc.text(subtitleText, 20, yOffset);
            yOffset += 12;
          }
          break;

        case 'body':
          if (section.content) {
            // Extract text from HTML content if using rich text editor
            let bodyText = section.content;
            if (typeof section.content === 'string' && section.content.includes('<')) {
              const tempDiv = document.createElement('div');
              tempDiv.innerHTML = section.content;
              bodyText = tempDiv.textContent || tempDiv.innerText || '';
            }
            
            doc.setFontSize(12);
            doc.setTextColor(255, 255, 255);
            const splitText = doc.splitTextToSize(bodyText, contentWidth);
            doc.text(splitText, 20, yOffset);
            yOffset += splitText.length * 7;
          }
          break;

        case 'grid':
          try {
            const headerColumns = Object.keys(data[0] || {});
            
            // Get only visible data rows (first 50 max to avoid excessive PDF size)
            const visibleData = data.slice(0, 50);
            
            if (typeof doc.autoTable !== 'function') {
              // Fallback for when autoTable is not available
              console.warn('Using fallback grid rendering because autoTable is not available');
              
              // Simple manual table rendering
              const cellWidth = contentWidth / headerColumns.length;
              const cellHeight = 10;
              const startX = 20;
              
              // Draw header
              doc.setFillColor(80, 80, 80);
              doc.setTextColor(255, 143, 0);
              doc.setFontSize(10);
              
              headerColumns.forEach((header, index) => {
                const x = startX + (index * cellWidth);
                doc.rect(x, yOffset, cellWidth, cellHeight, 'F');
                doc.text(header, x + cellWidth/2, yOffset + cellHeight/2, { align: 'center', baseline: 'middle' });
              });
              
              yOffset += cellHeight;
              
              // Draw data rows (limit to 50 rows)
              doc.setFillColor(255, 255, 255);
              doc.setTextColor(0, 0, 0);
              
              visibleData.forEach((row, rowIndex) => {
                const rowValues = Object.values(row);
                rowValues.forEach((value, colIndex) => {
                  const x = startX + (colIndex * cellWidth);
                  doc.rect(x, yOffset, cellWidth, cellHeight, 'S');
                  // Convert any value to string and truncate if necessary
                  const textValue = String(value).substring(0, 15);
                  doc.text(textValue, x + cellWidth/2, yOffset + cellHeight/2, { align: 'center', baseline: 'middle' });
                });
                yOffset += cellHeight;
              });
              
              // Add some extra space
              yOffset += 10;
            } else {
              // Use autoTable if available
              doc.autoTable({
                startY: yOffset,
                head: [headerColumns],
                body: visibleData.map(Object.values),
                theme: 'grid',
                styles: {
                  font: 'helvetica',
                  textColor: [0, 0, 0],
                  fillColor: [255, 255, 255],
                  lineWidth: 0.1,
                  lineColor: [200, 200, 200],
                  cellPadding: 3,
                },
                headStyles: {
                  fillColor: [80, 80, 80],
                  textColor: [255, 143, 0],
                  fontStyle: 'bold',
                },
                margin: { left: 20, right: 20 },
                tableWidth: contentWidth,
                columnStyles: headerColumns.reduce((styles, _, index) => {
                  styles[index] = { cellWidth: 'auto' };
                  return styles;
                }, {} as Record<number, any>),
              });
              
              // Check if lastAutoTable exists
              if (doc.lastAutoTable && typeof doc.lastAutoTable.finalY === 'number') {
                yOffset = doc.lastAutoTable.finalY + 10;
              } else {
                // Fallback if lastAutoTable is not available
                yOffset += 40 + (visibleData.length * 10); // Estimate based on row count
                console.warn('lastAutoTable not available, using estimated offset');
              }
            }
          } catch (tableError) {
            console.error('Error generating table:', tableError);
            // Add error message in PDF
            doc.setTextColor(255, 0, 0);
            doc.setFontSize(10);
            doc.text('Error rendering table. Please try again.', 20, yOffset + 5);
            yOffset += 15;
          }
          break;

        case 'chart':
          if (section.content) {
            try {
              // Find the chart element with the correct ID
              const chartElement = document.querySelector(`#chart-${section.id}`);
              if (chartElement) {
                // High-quality settings for html2canvas
                const canvas = await html2canvas(chartElement as HTMLElement, {
                  scale: 2, // Higher scale for better quality
                  useCORS: true,
                  allowTaint: true,
                  backgroundColor: null,
                  logging: false,
                });
                
                const imgData = canvas.toDataURL('image/png', 1.0);
                
                // Calculate aspect ratio to maintain chart proportions
                const chartWidth = contentWidth;
                const chartHeight = (canvas.height / canvas.width) * chartWidth;
                
                doc.addImage(imgData, 'PNG', 20, yOffset, chartWidth, chartHeight);
                yOffset += chartHeight + 10;
              }
            } catch (error) {
              console.error('Error rendering chart in PDF:', error);
              // Add error message in PDF
              doc.setTextColor(255, 0, 0);
              doc.setFontSize(10);
              doc.text('Error rendering chart. Please try again.', 20, yOffset + 5);
              yOffset += 15;
            }
          }
          break;
      }

      // Add page if needed with some margin to avoid cutting content
      if (yOffset > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        yOffset = 20;
      }
    }

    // Add footer with report generation time
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Generated on ${new Date().toLocaleString()}`, pageWidth / 2, 
             doc.internal.pageSize.getHeight() - 10, { align: 'center' });

    // Save the PDF
    doc.save('financial_data_report.pdf');
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}; 