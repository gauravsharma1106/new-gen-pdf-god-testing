import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { DocumentSettings, Orientation, ExportQuality } from '../types';
import { PAGE_DIMENSIONS } from '../constants';

// --- Helper: Physically split DOM nodes by page breaks ---
const splitDomByPageBreaks = (sourceElement: HTMLElement): HTMLElement[] => {
  const chunks: HTMLElement[] = [];
  let currentBuffer = document.createElement('div');
  
  // Use childNodes to capture text nodes, comments, and elements
  const nodes = Array.from(sourceElement.childNodes);
  
  if (nodes.length === 0) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = sourceElement.innerHTML;
      return [wrapper];
  }

  nodes.forEach((node) => {
    // If text node, just append
    if (node.nodeType === Node.TEXT_NODE) {
        currentBuffer.appendChild(node.cloneNode(true));
        return;
    }

    if (node instanceof HTMLElement) {
        const el = node;
        // Check for break classes or inline styles
        const style = el.style;
        const hasBreakClass = el.classList.contains('page-break');
        const hasInlineBreak = style.breakAfter === 'always' || style.pageBreakAfter === 'always';
        
        // Spacer check: <div class="page-break"></div>
        const isSpacerBreak = hasBreakClass && el.tagName === 'DIV' && el.innerHTML.trim() === '';

        if (isSpacerBreak) {
            // Finish current page, start next. Don't add the spacer itself if it's empty.
            if (currentBuffer.childNodes.length > 0) chunks.push(currentBuffer);
            currentBuffer = document.createElement('div');
            return; 
        }

        currentBuffer.appendChild(el.cloneNode(true));

        if (hasBreakClass || hasInlineBreak) {
            if (currentBuffer.childNodes.length > 0) chunks.push(currentBuffer);
            currentBuffer = document.createElement('div');
        }
    } else {
        // Comments, etc.
        currentBuffer.appendChild(node.cloneNode(true));
    }
  });

  if (currentBuffer.childNodes.length > 0) {
      chunks.push(currentBuffer);
  }

  return chunks;
};

export const exportToPDF = async (
  htmlContent: string, 
  settings: DocumentSettings, 
  filename: string = 'document.pdf'
) => {
  await document.fonts.ready;

  // 1. Calculate PDF Dimensions
  const pageDims = PAGE_DIMENSIONS[settings.pageSize];
  const pdfWidthMm = settings.orientation === Orientation.PORTRAIT ? pageDims.width : pageDims.height;
  const pdfHeightMm = settings.orientation === Orientation.PORTRAIT ? pageDims.height : pageDims.width;

  // Standard Web DPI (96) for calculation
  const DPI = 96;
  const pdfPageWidthPx = Math.ceil(pdfWidthMm * (DPI / 25.4));
  const pdfPageHeightPx = Math.ceil(pdfHeightMm * (DPI / 25.4));

  // 2. Initialize PDF
  const pdf = new jsPDF({
    orientation: settings.orientation,
    unit: 'mm',
    format: settings.pageSize.toLowerCase(),
    compress: true
  });

  // 3. Prepare Staging Container
  const stagingContainer = document.createElement('div');
  Object.assign(stagingContainer.style, {
    position: 'fixed',
    left: '-20000px', // Move far off-screen
    top: '0',
    zIndex: '-9999',
    visibility: 'visible', // CRITICAL: Must be visible for text to render
    backgroundColor: '#ffffff'
  });
  document.body.appendChild(stagingContainer);

  // 4. Pre-process HTML (Scope CSS)
  const scopedHtml = htmlContent.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (match, css) => {
      return `<style>${css.replace(/body/g, '.preview-scope')}</style>`;
  });

  const tempProcessor = document.createElement('div');
  tempProcessor.innerHTML = scopedHtml;
  
  // 5. Split by Explicit Page Breaks
  const logicalPages = splitDomByPageBreaks(tempProcessor);

  let globalPageCount = 0;

  // 6. Render Loop
  for (const pageContent of logicalPages) {
    // A. Mount content to calculate natural dimensions
    stagingContainer.innerHTML = '';
    
    // Wrapper to apply user settings (Margins, Fonts)
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'preview-scope';
    Object.assign(contentWrapper.style, {
      backgroundColor: '#ffffff',
      width: 'fit-content', 
      minWidth: `${pdfPageWidthPx}px`, 
      paddingTop: `${settings.marginTop}mm`,
      paddingRight: `${settings.marginRight}mm`,
      paddingBottom: `${settings.marginBottom}mm`,
      paddingLeft: `${settings.marginLeft}mm`,
      fontFamily: settings.fontFamily,
      lineHeight: settings.lineHeight,
      boxSizing: 'border-box'
    });
    
    // Inject Base CSS with Font Smoothing
    const styleBlock = document.createElement('style');
    styleBlock.innerHTML = `
      .preview-scope { 
        font-family: ${settings.fontFamily}; 
        color: black; 
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;
        font-variant-ligatures: common-ligatures;
      }
      .preview-scope * { box-sizing: border-box; }
    `;
    contentWrapper.appendChild(styleBlock);
    contentWrapper.appendChild(pageContent);
    stagingContainer.appendChild(contentWrapper);

    // B. Wait for browser layout
    await new Promise(r => setTimeout(r, 50));

    // C. Measure Natural Dimensions
    const contentWidth = contentWrapper.scrollWidth;
    const contentHeight = contentWrapper.scrollHeight;

    // D. Smart Scaling Logic
    let scaleRatio = contentWidth / pdfPageWidthPx;
    if (scaleRatio < 1) scaleRatio = 1;

    const captureHeight = pdfPageHeightPx * scaleRatio;
    
    // Calculate number of PDF pages needed for this logical section
    const slices = Math.ceil(contentHeight / captureHeight) || 1;

    // E. Slicing Loop (Auto-Pagination)
    for (let i = 0; i < slices; i++) {
        if (globalPageCount > 0) pdf.addPage();
        globalPageCount++;

        // We lock the staging container to the exact window size we want to capture
        Object.assign(stagingContainer.style, {
            width: `${contentWidth}px`,
            height: `${captureHeight}px`,
            overflow: 'hidden' // Crop everything outside this window
        });

        // We slide the content up to show the current slice
        contentWrapper.style.transform = `translateY(-${i * captureHeight}px)`;

        // Capture!
        // Improved Quality Logic: Higher scales for crisper text
        let scaleFactor = 2; // Default Low
        if (settings.quality === ExportQuality.BALANCED) scaleFactor = 3;
        if (settings.quality === ExportQuality.HIGH) scaleFactor = 4;

        const canvas = await html2canvas(stagingContainer, {
            scale: scaleFactor,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            width: contentWidth,
            height: captureHeight,
            windowWidth: contentWidth,
            windowHeight: captureHeight,
            onclone: (clonedDoc) => {
                // Ensure fonts are visible in clone
                const scope = clonedDoc.querySelector('.preview-scope') as HTMLElement;
                if(scope) {
                    scope.style.fontFeatureSettings = '"liga" 1, "kern" 1';
                }
            }
        });

        // Use PNG for lossless quality (removes JPEG artifacts on text)
        const imgData = canvas.toDataURL('image/png');

        // Add Image to PDF
        // Use 'SLOW' compression for better optimization without quality loss (since it's PNG)
        // or leaving it undefined usually defaults to a balanced approach. 
        // We avoid 'FAST' which can look bad.
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidthMm, pdfHeightMm, undefined, 'SLOW');

        // Clean memory
        const ctx = canvas.getContext('2d');
        if(ctx) ctx.clearRect(0,0,canvas.width,canvas.height);
        canvas.remove();
    }
  }

  // Cleanup DOM
  document.body.removeChild(stagingContainer);
  
  const finalName = filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`;
  pdf.save(finalName);
};