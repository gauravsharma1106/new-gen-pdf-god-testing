import React from 'react';
import { DocumentSettings, PageSize, Orientation, ExportQuality } from '../types';
import { Sliders, Layout, Type as TypeIcon, Minimize2, Maximize2, FileText, Gauge } from 'lucide-react';

interface ControlsProps {
  settings: DocumentSettings;
  onUpdate: (settings: DocumentSettings) => void;
  isOpen: boolean;
  toggleOpen: () => void;
}

const Controls: React.FC<ControlsProps> = ({ settings, onUpdate, isOpen, toggleOpen }) => {
  
  const handleChange = (key: keyof DocumentSettings, value: any) => {
    onUpdate({ ...settings, [key]: value });
  };

  if (!isOpen) {
    return (
      <button 
        onClick={toggleOpen}
        className="fixed right-6 bottom-6 md:top-24 md:bottom-auto w-12 h-12 bg-white rounded-full shadow-xl shadow-verdant-900/10 flex items-center justify-center z-40 hover:scale-105 transition-transform text-verdant-600"
      >
        <Sliders size={20} />
      </button>
    );
  }

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white/80 backdrop-blur-xl border-l border-white shadow-2xl z-40 overflow-y-auto p-6 transition-transform duration-300 ease-out">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
          <Sliders size={18} className="text-verdant-500" />
          Settings
        </h3>
        <button onClick={toggleOpen} className="text-gray-400 hover:text-gray-600">
          <Maximize2 size={18} />
        </button>
      </div>

      {/* Export Quality */}
      <div className="mb-8 p-4 bg-yellow-50 rounded-xl border border-yellow-100">
        <h4 className="text-xs font-bold text-yellow-700 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Gauge size={12} /> Optimization
        </h4>
        <p className="text-xs text-yellow-600 mb-3 leading-relaxed">
          If large files crash, try 'Low' or 'Balanced'. High quality uses more memory.
        </p>
        <div className="flex gap-2">
           {Object.values(ExportQuality).map(q => (
             <button
              key={q}
              onClick={() => handleChange('quality', q)}
              className={`flex-1 py-1 text-xs capitalize rounded border ${
                settings.quality === q 
                ? 'bg-yellow-200 border-yellow-300 text-yellow-800 font-medium' 
                : 'bg-white border-gray-200 text-gray-600'
              }`}
             >
               {q}
             </button>
           ))}
        </div>
      </div>

      {/* Header & Footer */}
      <div className="mb-8">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <FileText size={12} /> Header & Footer
        </h4>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Header Text</label>
            <input 
              type="text" 
              value={settings.headerText || ''}
              onChange={(e) => handleChange('headerText', e.target.value)}
              className="w-full bg-white/50 border border-gray-200 rounded-lg p-2 text-sm"
              placeholder="e.g. Confidential"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Footer Text</label>
            <input 
              type="text" 
              value={settings.footerText || ''}
              onChange={(e) => handleChange('footerText', e.target.value)}
              className="w-full bg-white/50 border border-gray-200 rounded-lg p-2 text-sm"
              placeholder="e.g. Company Name"
            />
          </div>
        </div>
      </div>

      {/* Layout Section */}
      <div className="mb-8">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Layout size={12} /> Layout
        </h4>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Page Size</label>
            <select 
              value={settings.pageSize}
              onChange={(e) => handleChange('pageSize', e.target.value)}
              className="w-full bg-white/50 border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-verdant-400 outline-none"
            >
              {Object.values(PageSize).map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Orientation</label>
            <div className="flex bg-white/50 rounded-lg p-1 border border-gray-200">
              <button 
                onClick={() => handleChange('orientation', Orientation.PORTRAIT)}
                className={`flex-1 py-1.5 text-xs font-medium rounded ${settings.orientation === Orientation.PORTRAIT ? 'bg-verdant-100 text-verdant-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                Portrait
              </button>
              <button 
                onClick={() => handleChange('orientation', Orientation.LANDSCAPE)}
                className={`flex-1 py-1.5 text-xs font-medium rounded ${settings.orientation === Orientation.LANDSCAPE ? 'bg-verdant-100 text-verdant-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                Landscape
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Margins */}
      <div className="mb-8">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Minimize2 size={12} /> Margins (mm)
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {['Top', 'Bottom', 'Left', 'Right'].map((side) => {
            const key = `margin${side}` as keyof DocumentSettings;
            return (
              <div key={side}>
                <label className="block text-xs text-gray-500 mb-1">{side}</label>
                <input 
                  type="number" 
                  value={settings[key] as number}
                  onChange={(e) => handleChange(key, parseInt(e.target.value) || 0)}
                  className="w-full bg-white/50 border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Typography */}
      <div className="mb-8">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <TypeIcon size={12} /> Typography
        </h4>
        <div className="space-y-4">
           <div>
            <label className="block text-sm text-gray-600 mb-1">Font Size (pt)</label>
            <input 
              type="range" 
              min="8" 
              max="24" 
              step="1"
              value={settings.fontSize}
              onChange={(e) => handleChange('fontSize', parseInt(e.target.value))}
              className="w-full accent-verdant-500"
            />
            <div className="text-right text-xs text-gray-500">{settings.fontSize}pt</div>
          </div>
           <div>
            <label className="block text-sm text-gray-600 mb-1">Line Height</label>
            <input 
              type="range" 
              min="1" 
              max="2.5" 
              step="0.1"
              value={settings.lineHeight}
              onChange={(e) => handleChange('lineHeight', parseFloat(e.target.value))}
              className="w-full accent-verdant-500"
            />
             <div className="text-right text-xs text-gray-500">{settings.lineHeight}</div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100">
        <label className="flex items-center gap-3 cursor-pointer">
          <input 
            type="checkbox"
            checked={settings.showPageNumbers}
            onChange={(e) => handleChange('showPageNumbers', e.target.checked)}
            className="w-4 h-4 text-verdant-500 rounded border-gray-300 focus:ring-verdant-400"
          />
          <span className="text-sm text-gray-600">Show Page Numbers</span>
        </label>
      </div>

    </div>
  );
};

export default Controls;
