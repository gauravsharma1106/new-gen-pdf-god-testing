import React from 'react';
import { EditorMode } from '../types';

interface EditorProps {
  mode: EditorMode;
  content: string;
  onChange: (value: string) => void;
}

const Editor: React.FC<EditorProps> = ({ mode, content, onChange }) => {
  return (
    <div className="w-full h-full flex flex-col bg-transparent">
      <div className="flex-none px-6 py-4 border-b border-gray-100 bg-white/30 backdrop-blur-sm">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          {mode === EditorMode.URL ? 'Enter URL' : 'Editor Input'}
        </span>
      </div>
      
      <div className="flex-1 relative overflow-hidden">
        {mode === EditorMode.URL ? (
           <div className="p-8">
             <input 
              type="text" 
              placeholder="https://example.com"
              className="w-full p-4 rounded-xl border border-gray-200 shadow-inner bg-white/80 focus:ring-2 focus:ring-verdant-400 outline-none text-lg text-gray-700"
              onChange={(e) => onChange(e.target.value)} // Just updating state for now
             />
             <p className="mt-4 text-sm text-gray-500">
               Paste a URL to fetch content. *Note: For this MVP demo, please paste raw HTML or use the Generative AI tool to simulate fetched content.*
             </p>
           </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              mode === EditorMode.HTML ? "<h1>Hello World</h1>" :
              mode === EditorMode.MARKDOWN ? "# Hello World" :
              "Start typing your document..."
            }
            className="w-full h-full p-6 md:p-8 resize-none bg-transparent outline-none font-mono text-sm md:text-base text-gray-700 leading-relaxed placeholder-gray-300"
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
};

export default Editor;
