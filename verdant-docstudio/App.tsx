import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import Preview from './components/Preview';
import Controls from './components/Controls';
import { Toast, ToastType } from './components/Toast';
import { EditorMode, DocumentSettings, PageSize, Orientation, ExportQuality, DocumentState } from './types';
import { DEFAULT_SETTINGS, MOCK_TEMPLATES, SAMPLE_MARKDOWN } from './constants';
import { exportToPDF } from './services/pdfService';
import { importDocx, mergePDFs, downloadBlob } from './services/fileService';
import { Download, X, LayoutTemplate, Eye, EyeOff, Plus, Trash2, Clock, Edit2 } from 'lucide-react';
import { marked } from 'https://esm.sh/marked';

const App: React.FC = () => {
  const [mode, setMode] = useState<EditorMode>(EditorMode.HTML);
  const [docTitle, setDocTitle] = useState('Untitled Document');
  const [content, setContent] = useState<string>('<h1>Welcome to Verdant DocStudio</h1><p>Start typing or select a template.</p>');
  const [settings, setSettings] = useState<DocumentSettings>({
    ...DEFAULT_SETTINGS,
    quality: ExportQuality.BALANCED
  });
  const [controlsOpen, setControlsOpen] = useState(false);
  const [livePreview, setLivePreview] = useState(true);
  
  // Notification State
  const [toast, setToast] = useState<{msg: string, type: ToastType} | null>(null);
  
  // Merge State
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const [isMerging, setIsMerging] = useState(false);

  // History State
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [history, setHistory] = useState<DocumentState[]>([]);

  // Templates Modal
  const [templateModalOpen, setTemplateModalOpen] = useState(false);

  // Load history
  useEffect(() => {
    const saved = localStorage.getItem('doc_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history");
      }
    }
  }, []);

  // Save history
  useEffect(() => {
    const timer = setTimeout(() => {
      const newEntry: DocumentState = {
        id: Date.now().toString(),
        title: docTitle,
        content,
        mode,
        settings,
        updatedAt: new Date()
      };
      const updatedHistory = [newEntry, ...history].slice(10); // Keep last 10
      // Fix history slicing bug: if we want to keep 10, slice(0, 10)
      const correctedHistory = [newEntry, ...history].slice(0, 10);
      setHistory(correctedHistory);
      localStorage.setItem('doc_history', JSON.stringify(correctedHistory));
    }, 5000); 
    return () => clearTimeout(timer);
  }, [content, mode, settings, docTitle]);

  useEffect(() => {
    if (content === '<h1>Welcome to Verdant DocStudio</h1><p>Start typing or select a template.</p>') {
      if (mode === EditorMode.MARKDOWN) setContent(SAMPLE_MARKDOWN);
    }
  }, [mode]);

  const handleExport = async () => {
    if (!livePreview) {
      setToast({ msg: "Please enable Live Preview to export PDF.", type: 'info' });
      return;
    }
    
    setToast({ msg: "Preparing your PDF...", type: 'loading' });
    
    // Use a timeout to allow the UI to update with the "Loading" toast
    setTimeout(async () => {
      try {
        // Prepare HTML for export
        let htmlToExport = content;
        
        if (mode === EditorMode.MARKDOWN) {
           htmlToExport = await marked.parse(content);
        } else if (mode === EditorMode.TEXT) {
           htmlToExport = content.split('\n').map(p => `<p>${p}</p>`).join('');
        }
        
        // Pass RAW HTML directly to service, not the DOM ID
        await exportToPDF(htmlToExport, settings, docTitle);
        setToast({ msg: "Export Successful!", type: 'success' });
      } catch (e) {
        console.error(e);
        setToast({ msg: (e as Error).message || "Export failed", type: 'error' });
      }
    }, 100);
  };

  const handleImportDocx = async (file: File) => {
    try {
      const html = await importDocx(file);
      setContent(html);
      setMode(EditorMode.HTML);
      setDocTitle(file.name.replace('.docx', ''));
      setToast({ msg: "DOCX Imported", type: 'success' });
    } catch (e) {
      setToast({ msg: "Failed to import DOCX", type: 'error' });
    }
  };

  const handleMergeFiles = async () => {
    if (mergeFiles.length < 2) return;
    setIsMerging(true);
    setToast({ msg: "Merging files...", type: 'loading' });
    try {
      const mergedPdfBytes = await mergePDFs(mergeFiles);
      downloadBlob(mergedPdfBytes, 'merged_document.pdf', 'application/pdf');
      setMergeFiles([]);
      setToast({ msg: "Merge Successful", type: 'success' });
    } catch (e) {
      setToast({ msg: "Failed to merge PDFs", type: 'error' });
    } finally {
      setIsMerging(false);
    }
  };

  const loadHistoryItem = (item: DocumentState) => {
    setContent(item.content);
    setMode(item.mode);
    setSettings(item.settings);
    setDocTitle(item.title);
    setHistoryModalOpen(false);
    setToast({ msg: "Document loaded from history", type: 'info' });
  };

  const renderMergeView = () => (
    <div className="flex flex-col items-center justify-center h-full w-full p-8 bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-2xl w-full border border-gray-100">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
          <Plus className="text-verdant-500" /> Merge PDFs
        </h2>
        
        <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 mb-6 text-center hover:bg-gray-50 transition-colors relative">
          <input 
            type="file" 
            multiple 
            accept="application/pdf"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={(e) => {
              if (e.target.files) setMergeFiles(prev => [...prev, ...Array.from(e.target.files || [])]);
            }}
          />
          <p className="text-gray-500">Drag & Drop PDFs here or click to upload</p>
        </div>

        <div className="space-y-2 mb-8">
          {mergeFiles.map((file, idx) => (
            <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
              <span className="text-sm text-gray-700 truncate">{file.name}</span>
              <button 
                onClick={() => setMergeFiles(prev => prev.filter((_, i) => i !== idx))}
                className="text-red-400 hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {mergeFiles.length === 0 && <p className="text-sm text-gray-400 italic">No files selected</p>}
        </div>

        <button 
          onClick={handleMergeFiles}
          disabled={mergeFiles.length < 2 || isMerging}
          className="w-full py-3 bg-verdant-500 text-white rounded-xl font-medium hover:bg-verdant-600 disabled:opacity-50 transition-all shadow-lg shadow-verdant-500/20"
        >
          {isMerging ? 'Merging...' : 'Merge Files'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-screen bg-[#FDFEFE] text-slate-800 overflow-hidden font-sans">
      <Sidebar 
        currentMode={mode} 
        onModeChange={setMode} 
        onImportDoc={handleImportDocx}
        onSettingsClick={() => setControlsOpen(true)}
        onHistoryClick={() => setHistoryModalOpen(true)}
      />

      <div className="flex-1 flex flex-col ml-20 transition-all duration-300">
        <header className="h-16 flex items-center justify-between px-6 md:px-10 border-b border-gray-100 bg-white/40 backdrop-blur-md z-30">
          <div className="flex items-center gap-2 group">
             <div className="relative">
               <input 
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="font-semibold text-lg tracking-tight text-verdant-800 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-verdant-500 focus:outline-none transition-colors w-48 md:w-64 px-1"
                  placeholder="Document Name"
               />
               <Edit2 className="w-3 h-3 text-gray-400 absolute -right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
             </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 font-medium">Auto-saved</span>
          </div>

          <div className="flex items-center gap-3">
            {mode !== EditorMode.MERGE && (
              <>
                 <button 
                  onClick={() => setTemplateModalOpen(true)}
                  className="p-2 text-gray-500 hover:text-verdant-600 hover:bg-white rounded-lg transition-all"
                  title="Templates"
                >
                  <LayoutTemplate size={20} />
                </button>
                <button 
                  onClick={() => setLivePreview(!livePreview)}
                  className={`p-2 rounded-lg transition-all flex items-center gap-2 text-sm font-medium ${livePreview ? 'bg-verdant-50 text-verdant-600' : 'text-gray-500 hover:bg-gray-100'}`}
                  title="Toggle Live Preview"
                >
                  {livePreview ? <Eye size={20} /> : <EyeOff size={20} />}
                  <span className="hidden md:inline">Preview</span>
                </button>
                <div className="h-6 w-[1px] bg-gray-200 mx-1" />
                <button 
                  onClick={handleExport}
                  disabled={toast?.type === 'loading'}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-verdant-500 hover:bg-verdant-600 rounded-lg shadow-lg shadow-verdant-500/20 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <Download size={16} />
                  {toast?.type === 'loading' ? 'Exporting...' : 'Export'}
                </button>
              </>
            )}
          </div>
        </header>

        {mode === EditorMode.MERGE ? (
          renderMergeView()
        ) : (
          <main className="flex-1 flex overflow-hidden relative">
            <div className={`h-full border-r border-gray-100 flex flex-col bg-white/20 transition-all duration-300 ${livePreview ? 'w-1/2' : 'w-full'}`}>
              <Editor mode={mode} content={content} onChange={setContent} />
            </div>
            {livePreview && (
              <div className="w-1/2 h-full bg-gray-100 relative">
                <Preview content={content} mode={mode} settings={settings} />
              </div>
            )}
            <Controls 
              settings={settings} 
              onUpdate={setSettings} 
              isOpen={controlsOpen}
              toggleOpen={() => setControlsOpen(!controlsOpen)}
            />
          </main>
        )}
      </div>

      {toast && (
        <Toast 
          message={toast.msg} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {historyModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[80vh] flex flex-col">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Clock size={18} /> History
                </h3>
                <button onClick={() => setHistoryModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>
              <div className="p-4 overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No history yet.</p>
                ) : (
                  history.map((item, i) => (
                    <button 
                      key={i}
                      onClick={() => loadHistoryItem(item)}
                      className="w-full text-left p-3 hover:bg-verdant-50 rounded-lg mb-2 border border-gray-100 transition-colors group"
                    >
                      <div className="text-sm font-medium text-gray-800">{item.title}</div>
                      <div className="text-xs text-gray-400 mt-1 flex justify-between">
                         <span>{new Date(item.updatedAt).toLocaleString()}</span>
                         <span className="uppercase text-[10px] bg-gray-100 px-1 rounded text-gray-500 group-hover:bg-verdant-200 group-hover:text-verdant-800">{item.mode}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
           </div>
        </div>
      )}

      {templateModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-800">Choose a Template</h3>
                <button onClick={() => setTemplateModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {MOCK_TEMPLATES.map(t => (
                  <div 
                    key={t.id} 
                    className="border border-gray-200 rounded-xl p-4 cursor-pointer hover:border-verdant-500 hover:bg-verdant-50 transition-all"
                    onClick={() => {
                      setContent(t.content);
                      setMode(EditorMode.HTML);
                      setTemplateModalOpen(false);
                      setDocTitle(t.name);
                    }}
                  >
                    <div className="h-32 bg-white border border-gray-100 rounded-lg mb-3 overflow-hidden text-[6px] text-gray-400 p-2">
                      <div dangerouslySetInnerHTML={{ __html: t.content }} />
                    </div>
                    <h4 className="font-medium text-gray-800">{t.name}</h4>
                  </div>
                ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;