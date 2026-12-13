import { createEmptyDocument, DanDocument, getDocumentStats } from '../engine';
import { DocumentTab } from '../types';

let tabSeq = 1;
export function nextTabId(): string {
  tabSeq += 1;
  return `tab_${Date.now().toString(36)}_${tabSeq}`;
}

export function isBlankUntouchedTab(tab: DocumentTab): boolean {
  if (tab.isDirty || tab.doc.sourceFormat !== 'new') return false;
  const stats = getDocumentStats(tab.doc);
  return stats.chars === 0 && stats.tables === 0 && stats.images === 0;
}

export interface TabCollectionState {
  tabs: DocumentTab[];
  activeTabId: string;
}

export function createNewTabInState(
  state: TabCollectionState,
  title: string
): TabCollectionState {
  const newTab: DocumentTab = {
    id: nextTabId(),
    doc: createEmptyDocument(title),
    isDirty: false,
  };
  return {
    tabs: [...state.tabs, newTab],
    activeTabId: newTab.id,
  };
}

export function openDocInState(
  state: TabCollectionState,
  doc: DanDocument,
  openedFileDir?: string
): TabCollectionState {
  const activeIdx = state.tabs.findIndex((t) => t.id === state.activeTabId);
  const activeTab = activeIdx >= 0 ? state.tabs[activeIdx] : state.tabs[0];

  if (activeTab && isBlankUntouchedTab(activeTab)) {
    const updatedTab: DocumentTab = {
      ...activeTab,
      doc,
      isDirty: false,
      openedFileDir,
    };
    const nextTabs = state.tabs.map((t) => (t.id === activeTab.id ? updatedTab : t));
    return { tabs: nextTabs, activeTabId: activeTab.id };
  }

  const newTab: DocumentTab = {
    id: nextTabId(),
    doc,
    isDirty: false,
    openedFileDir,
  };
  return {
    tabs: [...state.tabs, newTab],
    activeTabId: newTab.id,
  };
}

export function closeTabInState(
  state: TabCollectionState,
  tabId: string,
  fallbackTitle = '제목 없는 문서'
): TabCollectionState {
  const idx = state.tabs.findIndex((t) => t.id === tabId);
  if (idx < 0) return state;

  const remaining = state.tabs.filter((t) => t.id !== tabId);
  if (remaining.length === 0) {
    const blank: DocumentTab = {
      id: nextTabId(),
      doc: createEmptyDocument(fallbackTitle),
      isDirty: false,
    };
    return { tabs: [blank], activeTabId: blank.id };
  }

  if (state.activeTabId !== tabId) {
    return { tabs: remaining, activeTabId: state.activeTabId };
  }

  const nextIdx = idx > 0 ? idx - 1 : 0;
  return {
    tabs: remaining,
    activeTabId: remaining[nextIdx].id,
  };
}
