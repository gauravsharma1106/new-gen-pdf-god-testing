import { DocumentSettings, PageSize, Orientation, ExportQuality } from './types';

export const DEFAULT_SETTINGS: DocumentSettings = {
  pageSize: PageSize.A4,
  orientation: Orientation.PORTRAIT,
  marginTop: 20, // mm
  marginBottom: 20, // mm
  marginLeft: 20, // mm
  marginRight: 20, // mm
  fontSize: 12, // pt
  lineHeight: 1.5,
  showPageNumbers: true,
  fontFamily: 'Inter, sans-serif',
  headerText: '',
  footerText: '',
  quality: ExportQuality.BALANCED
};

export const PAGE_DIMENSIONS: Record<PageSize, { width: number; height: number }> = {
  [PageSize.A4]: { width: 210, height: 297 }, // mm
  [PageSize.LETTER]: { width: 215.9, height: 279.4 },
  [PageSize.LEGAL]: { width: 215.9, height: 355.6 }
};

export const MOCK_TEMPLATES = [
  {
    id: 'resume',
    name: 'Simple Resume',
    content: `<h1>John Doe</h1><p>Software Engineer</p><hr/><h3>Experience</h3><p>Senior Developer at Tech Corp (2020-Present)</p>`
  },
  {
    id: 'invoice',
    name: 'Invoice',
    content: `<h1>INVOICE #001</h1><p>Date: 2023-10-27</p><table style="width:100%; border-collapse: collapse; margin-top: 20px;"><thead><tr style="background:#eee;"><th style="padding:8px; text-align:left;">Item</th><th style="padding:8px; text-align:right;">Cost</th></tr></thead><tbody><tr><td style="padding:8px; border-bottom:1px solid #ddd;">Web Development Services</td><td style="padding:8px; text-align:right;">$1,000.00</td></tr></tbody></table>`
  }
];

export const SAMPLE_MARKDOWN = `# Project Proposal

## Executive Summary
This document outlines the strategy for the upcoming Q4 initiative.

## Key Objectives
1. Increase efficiency by **25%**
2. Reduce overhead
3. _Improve_ employee satisfaction

> "Innovation distinguishes between a leader and a follower."

- [ ] Phase 1: Planning
- [ ] Phase 2: Execution
`;