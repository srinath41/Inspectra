import { useWorkspaceStore } from './workspaceStore';

beforeEach(() => {
  useWorkspaceStore.getState().reset();
});

test('manages active file, tabs, dirty state, and reset cleanly', () => {
  const store = useWorkspaceStore.getState();

  const fileA = { id: 'f1', name: 'a.js', path: 'a.js', language: 'javascript', content: 'const a = 1;' };
  const fileB = { id: 'f2', name: 'b.py', path: 'b.py', language: 'python', content: 'x = 2' };

  store.setFiles([fileA, fileB]);
  store.openTab('f1');
  store.setActiveFile('f1');

  expect(useWorkspaceStore.getState().openTabs).toEqual(['f1']);
  expect(useWorkspaceStore.getState().activeFileId).toBe('f1');
  expect(useWorkspaceStore.getState().editorCode).toBe('const a = 1;');
  expect(useWorkspaceStore.getState().isDirty).toBe(false);

  store.updateCode('const a = 42;');
  expect(useWorkspaceStore.getState().isDirty).toBe(true);

  store.markSaved();
  expect(useWorkspaceStore.getState().isDirty).toBe(false);

  store.openTab('f2');
  store.setActiveFile('f2');
  store.closeTab('f2');
  expect(useWorkspaceStore.getState().activeFileId).toBe('f1');
  expect(useWorkspaceStore.getState().openTabs).toEqual(['f1']);

  store.reset();
  expect(useWorkspaceStore.getState().files).toEqual([]);
  expect(useWorkspaceStore.getState().openTabs).toEqual([]);
  expect(useWorkspaceStore.getState().activeFileId).toBeNull();
  expect(useWorkspaceStore.getState().analysisByFile).toEqual({});
});

test('isolates per-file analysis state and preserves unsaved edits on tab switch (BUG-QA-005 & BUG-QA-006)', () => {
  const store = useWorkspaceStore.getState();
  const f1 = { id: 'f1', name: 'main.py', path: 'main.py', language: 'python', content: 'print(1)' };
  const f2 = { id: 'f2', name: 'app.js', path: 'app.js', language: 'javascript', content: 'var x = 1;' };

  store.setFiles([f1, f2]);
  store.openTab('f1');
  store.setActiveFile('f1');
  store.updateCode('print(1 / 0)');

  // Switch to f2 and attach an analysis to f2
  store.openTab('f2');
  store.setActiveFile('f2');
  store.setAnalysis({ score: 45, bugs: [{ title: 'Loose equality' }], optimizations: [] });

  expect(useWorkspaceStore.getState().analysis?.score).toBe(45);

  // Switch back to f1: edits MUST be preserved (BUG-QA-005) and analysis MUST NOT leak from f2 (BUG-QA-006)
  store.setActiveFile('f1');
  expect(useWorkspaceStore.getState().editorCode).toBe('print(1 / 0)');
  expect(useWorkspaceStore.getState().analysis).toBeNull();

  // Switch back to f2: f2's analysis MUST still be intact
  store.setActiveFile('f2');
  expect(useWorkspaceStore.getState().analysis?.score).toBe(45);
});
