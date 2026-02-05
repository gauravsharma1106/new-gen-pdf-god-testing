import React, { useRef } from 'react';
import { 
  FileText, 
  Code, 
  Globe, 
  Type, 
  Settings, 
  History,
  Files,
  Upload,
  ChevronRight
} from 'lucide-react';
import { EditorMode } from '../types';

interface SidebarProps {
  currentMode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  onImportDoc: (file: File) => void;
  onSettingsClick: () => void;
  onHistoryClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentMode, 
  onModeChange, 
  onImportDoc, 
  onSettingsClick,
  onHistoryClick
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImportDoc(e.target.files[0]);
    }
  };

  const SidebarItem = ({ 
    active, 
    onClick, 
    icon: Icon, 
    label, 
    primary = false 
  }: { 
    active?: boolean; 
    onClick: () => void; 
    icon: any; 
    label: string;
    primary?: boolean;
  }) => (
    <button 
      onClick={onClick}
      className={`
        w-full h-12 flex items-center px-4 mb-3 transition-all duration-200 group-hover:px-6
        ${active 
          ? 'text-verdant-600 bg-verdant-50 border-r-4 border-verdant-500' 
          : 'text-gray-500 hover:text-verdant-600 hover:bg-gray-50'
        }
      `}
    >
      <div className={`
        flex items-center justify-center w-8 h-8 rounded-lg shrink-0 transition-all
        ${primary ? 'bg-verdant-500 text-white shadow-md' : ''}
        ${active && !primary ? 'bg-white shadow-sm' : ''}
      `}>
        <Icon size={primary ? 18 : 20} />
      </div>
      <span className="ml-4 text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75 origin-left">
        {label}
      </span>
    </button>
  );

  return (
    <div className="fixed left-0 top-0 h-full w-20 hover:w-64 bg-white/80 backdrop-blur-xl border-r border-glass-border flex flex-col items-start py-6 z-50 transition-all duration-300 shadow-xl shadow-gray-200/50 group overflow-hidden">
      
      {/* Brand */}
      <div className="w-full flex items-center px-6 mb-8">
        <div className="w-8 h-8 bg-verdant-500 rounded-xl shrink-0 shadow-lg shadow-verdant-500/30 flex items-center justify-center text-white font-bold">
          V
        </div>
        <span className="ml-4 font-bold text-lg text-gray-800 tracking-tight opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
          Verdant
        </span>
      </div>

      <div className="flex-1 w-full overflow-y-auto no-scrollbar py-2">
        <div className="px-6 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          Tools
        </div>

        <SidebarItem 
          active={currentMode === EditorMode.TEXT}
          onClick={() => onModeChange(EditorMode.TEXT)}
          icon={Type}
          label="Rich Text"
        />
        <SidebarItem 
          active={currentMode === EditorMode.HTML}
          onClick={() => onModeChange(EditorMode.HTML)}
          icon={Code}
          label="HTML Source"
        />
        <SidebarItem 
          active={currentMode === EditorMode.MARKDOWN}
          onClick={() => onModeChange(EditorMode.MARKDOWN)}
          icon={FileText}
          label="Markdown"
        />
        <SidebarItem 
          active={currentMode === EditorMode.URL}
          onClick={() => onModeChange(EditorMode.URL)}
          icon={Globe}
          label="URL Import"
        />
        <SidebarItem 
          active={currentMode === EditorMode.MERGE}
          onClick={() => onModeChange(EditorMode.MERGE)}
          icon={Files}
          label="Merge PDFs"
        />

        <div className="w-full h-px bg-gray-100 my-4" />
        
        <input 
          type="file" 
          accept=".docx" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileChange}
        />
        <SidebarItem 
          onClick={() => fileInputRef.current?.click()}
          icon={Upload}
          label="Import DOCX"
          primary
        />
      </div>

      <div className="w-full pt-4 border-t border-gray-100">
        <SidebarItem 
          onClick={onHistoryClick}
          icon={History}
          label="History"
        />
        <SidebarItem 
          onClick={onSettingsClick}
          icon={Settings}
          label="Settings"
        />
      </div>
    </div>
  );
};

export default Sidebar;
