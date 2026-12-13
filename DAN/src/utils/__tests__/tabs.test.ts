import { describe, expect, it } from 'vitest';
import { createEmptyDocument, createParagraph, createSampleDocument } from '../../engine';
import {
  closeTabInState,
  createNewTabInState,
  isBlankUntouchedTab,
  openDocInState,
  TabCollectionState,
} from '../tabManager';

describe('Multi-Document Tab Manager', () => {
  it('preserves modified previous document when clicking New Document', () => {
    const editedDoc = createSampleDocument();
    editedDoc.blocks.push(createParagraph('사용자가 수정 중인 문단'));

    const initial: TabCollectionState = {
      tabs: [{ id: 'tab_1', doc: editedDoc, isDirty: true }],
      activeTabId: 'tab_1',
    };

    const next = createNewTabInState(initial, '제목 없는 문서 1');

    expect(next.tabs).toHaveLength(2);
    expect(next.activeTabId).toBe(next.tabs[1].id);
    expect(next.tabs[0].id).toBe('tab_1');
    expect(next.tabs[0].isDirty).toBe(true);
    expect(next.tabs[0].doc.blocks[next.tabs[0].doc.blocks.length - 1]).toMatchObject({
      type: 'paragraph',
    });
    expect(next.tabs[1].isDirty).toBe(false);
  });

  it('replaces an untouched blank tab when opening a file, but adds a new tab when current tab has edits', () => {
    const blankState: TabCollectionState = {
      tabs: [{ id: 'tab_blank', doc: createEmptyDocument('제목 없는 문서 1'), isDirty: false }],
      activeTabId: 'tab_blank',
    };
    expect(isBlankUntouchedTab(blankState.tabs[0])).toBe(true);

    const openedDoc = createSampleDocument();
    const afterOpenBlank = openDocInState(blankState, openedDoc, 'D:\\Docs');
    expect(afterOpenBlank.tabs).toHaveLength(1);
    expect(afterOpenBlank.tabs[0].openedFileDir).toBe('D:\\Docs');
    expect(afterOpenBlank.tabs[0].isDirty).toBe(false);

    const dirtyState: TabCollectionState = {
      tabs: [{ id: 'tab_dirty', doc: createSampleDocument(), isDirty: true }],
      activeTabId: 'tab_dirty',
    };
    const afterOpenDirty = openDocInState(dirtyState, createEmptyDocument('opened.hwpx'), 'D:\\Other');
    expect(afterOpenDirty.tabs).toHaveLength(2);
    expect(afterOpenDirty.tabs[0].isDirty).toBe(true);
    expect(afterOpenDirty.activeTabId).toBe(afterOpenDirty.tabs[1].id);
  });

  it('activates neighboring tab on close and creates a fresh blank tab when closing the last tab', () => {
    const state: TabCollectionState = {
      tabs: [
        { id: 't1', doc: createSampleDocument(), isDirty: false },
        { id: 't2', doc: createEmptyDocument('문서 2'), isDirty: false },
      ],
      activeTabId: 't2',
    };

    const afterCloseT2 = closeTabInState(state, 't2', '새 문서');
    expect(afterCloseT2.tabs).toHaveLength(1);
    expect(afterCloseT2.activeTabId).toBe('t1');

    const afterCloseLast = closeTabInState(afterCloseT2, 't1', '제목 없는 문서');
    expect(afterCloseLast.tabs).toHaveLength(1);
    expect(afterCloseLast.tabs[0].id).not.toBe('t1');
    expect(afterCloseLast.tabs[0].isDirty).toBe(false);
    expect(afterCloseLast.tabs[0].doc.title).toBe('제목 없는 문서');
  });
});
