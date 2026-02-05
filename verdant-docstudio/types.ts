export enum PageSize {
  A4 = 'A4',
  LETTER = 'LETTER',
  LEGAL = 'LEGAL'
}

export enum Orientation {
  PORTRAIT = 'portrait',
  LANDSCAPE = 'landscape'
}

export enum EditorMode {
  HTML = 'html',
  MARKDOWN = 'markdown',
  TEXT = 'text',
  URL = 'url',
  MERGE = 'merge'
}

export enum ExportQuality {
  LOW = 'low',     // 1.0 scale (Fast)
  BALANCED = 'balanced', // 2.0 scale (Default)
  HIGH = 'high'    // 3.0 scale (Slow)
}

export interface DocumentSettings {
  pageSize: PageSize;
  orientation: Orientation;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  fontSize: number;
  lineHeight: number;
  showPageNumbers: boolean;
  fontFamily: string;
  headerText: string;
  footerText: string;
  quality: ExportQuality;
}

export interface DocumentState {
  id: string;
  title: string;
  content: string;
  mode: EditorMode;
  settings: DocumentSettings;
  updatedAt: Date;
}

export enum ExportFormat {
  PDF = 'pdf',
  HTML = 'html',
  TXT = 'txt',
  DOCX = 'docx'
}