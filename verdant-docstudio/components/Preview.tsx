import React, { useEffect, useRef, useState, useMemo } from 'react';
import { DocumentSettings, EditorMode, Orientation } from '../types';
import { PAGE_DIMENSIONS } from '../constants';
import { marked } from 'https://esm.sh/marked';

interface PreviewProps {
  content: string;
  mode: EditorMode;
  settings: DocumentSettings;
}

const Preview: React.FC<PreviewProps> = ({ content, mode, settings }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [pages, setPages] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // 1. Parse and Split Content into Pages
  useEffect(() => {
    const processContent = async () => {
      setIsProcessing(true);
      try {
        let rawHtml = '';
        if (mode === EditorMode.MARKDOWN) {
          rawHtml = await marked.parse(content);
        } else if (mode === EditorMode.TEXT) {
          rawHtml = content.split('\n').map(p => `<p>${p}</p>`).join('');
        } else {
          rawHtml = content;
        }

        // --- Logic to Split HTML by Page Break ---
        const parser = new DOMParser();
        const doc = parser.parseFromString(rawHtml, 'text/html');
        const bodyChildren = Array.from(doc.body.children);

        const pageBuffers: string[] = [];
        let currentBuffer = '';

        if (bodyChildren.length === 0) {
            // Handle plain text or no tags
            pageBuffers.push(rawHtml);
        } else {
            bodyChildren.forEach((child) => {
                const el = child as HTMLElement;
                const outer = el.outerHTML;
                
                // Detection
                const isBreakEl = el.classList.contains('page-break') && el.tagName === 'DIV' && el.innerHTML.trim() === '';
                const hasBreakClass = el.classList.contains('page-break');
                const hasStyleBreak = el.style.breakAfter === 'always' || el.style.pageBreakAfter === 'always';

                if (isBreakEl) {
                    // Explicit Spacer Break
                    if (currentBuffer) pageBuffers.push(currentBuffer);
                    currentBuffer = '';
                } else if (hasBreakClass || hasStyleBreak) {
                    // Content with break after
                    currentBuffer += outer;
                    pageBuffers.push(currentBuffer);
                    currentBuffer = '';
                } else {
                    // Normal content
                    currentBuffer += outer;
                }
            });
            if (currentBuffer) pageBuffers.push(currentBuffer);
        }

        // Apply Scoping to each page
        // We inject the <style> tags from original content into EACH page 
        // to ensure styles persist across breaks
        const styleTags = rawHtml.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || [];
        const globalStyles = styleTags.join('\n');
        
        // Scope the global styles
        const scopedStyles = globalStyles.replace(/body\s*{/g, '.preview-scope {')
                                         .replace(/body\s*>/g, '.preview-scope >')
                                         .replace(/html/g, '.preview-scope');

        const finalPages = pageBuffers.map(pb => {
            // Remove the style tags from buffer to avoid dupes, then prepend scoped
            const cleanPb = pb.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
            return `<style>${scopedStyles}</style>` + cleanPb;
        });

        setPages(finalPages.length > 0 ? finalPages : [rawHtml]);

      } catch (e) {
        console.error("Preview Render Error", e);
        setPages(["<p style='color:red'>Error rendering preview</p>"]);
      } finally {
        setIsProcessing(false);
      }
    };
    processContent();
  }, [content, mode]);


  // 2. Page Metrics
  const pageDims = PAGE_DIMENSIONS[settings.pageSize];
  const widthMm = settings.orientation === Orientation.PORTRAIT ? pageDims.width : pageDims.height;
  const heightMm = settings.orientation === Orientation.PORTRAIT ? pageDims.height : pageDims.width;
  
  // Screen approximation
  const MM_TO_PX = 3.78; 
  const pageWidthPx = widthMm * MM_TO_PX;
  // We don't limit height in preview, we let it flow, but we set min-height to look like paper

  // 3. Auto-Scaling
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const parentWidth = containerRef.current.parentElement?.clientWidth || 0;
      const availableWidth = parentWidth - 64; 
      
      const newScale = Math.min(1.2, availableWidth / pageWidthPx);
      setScale(Math.max(0.3, newScale));
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [pageWidthPx]);

  return (
    <div className="w-full h-full bg-gray-200/90 overflow-hidden flex flex-col items-center relative">
      <div 
        ref={containerRef}
        className="w-full h-full overflow-y-auto overflow-x-hidden flex flex-col items-center py-10 no-scrollbar"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            transition: 'transform 0.2s ease-out',
            paddingBottom: '100px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem' // Gap between pages
          }}
        >
            {/* Render Each Page as a separate Card */}
            {pages.map((pageHtml, index) => (
                <div 
                  key={index}
                  id={index === 0 ? 'preview-page' : `preview-page-${index}`} // Keep ID for reference
                  className="preview-scope bg-white text-black relative shadow-2xl transition-all"
                  style={{
                    width: `${widthMm}mm`,
                    minHeight: `${heightMm}mm`,
                    height: 'auto', 
                    paddingTop: `${settings.marginTop}mm`,
                    paddingBottom: `${settings.marginBottom}mm`,
                    paddingLeft: `${settings.marginLeft}mm`,
                    paddingRight: `${settings.marginRight}mm`,
                    fontFamily: settings.fontFamily,
                    fontSize: `${settings.fontSize}pt`,
                    lineHeight: settings.lineHeight,
                    boxSizing: 'border-box',
                    overflow: 'hidden'
                  }}
                >
                    {/* Page Number Watermark (Visual Only) */}
                    <div className="absolute -top-6 left-0 text-xs text-gray-500 font-bold uppercase tracking-widest">
                       Page {index + 1}
                    </div>

                    {/* Content */}
                    <div 
                      className="prose max-w-none break-words"
                      dangerouslySetInnerHTML={{ __html: pageHtml }} 
                    />
                </div>
            ))}
        </div>
      </div>

      <div className="absolute bottom-6 right-6 bg-gray-900/80 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-md pointer-events-none z-20 shadow-lg border border-white/10">
        {(scale * 100).toFixed(0)}% • {pages.length} Sheet{pages.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

export default Preview;