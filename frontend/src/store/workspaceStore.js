import { create } from 'zustand';

/**
 * Workspace Store — Active editor/project state.
 * Maintains per-file analysis state (analysisByFile) so switching files
 * never displays stale findings from another file (fixes BUG-QA-006).
 */
export const useWorkspaceStore = create((set, get) => ({
  project: null,
  projectId: null,

  files: [],
  activeFileId: null,
  openTabs: [],

  editorCode: '',
  editorLanguage: 'javascript',
  isDirty: false,

  execution: null,
  isExecuting: false,

  analysis: null,
  analysisByFile: {},
  debugSession: null,
  isAnalyzing: false,

  terminalOutput: [],
  isTerminalOpen: true,

  setProject: (project) => set({ project, projectId: project?._id || project?.id }),

  setFiles: (files) => set({ files }),

  addFile: (file) => set((state) => ({ files: [...state.files, file] })),

  setActiveFile: (fileId) => {
    const { files, analysisByFile } = get();
    const file = files.find((f) => f.id === fileId || f._id === fileId);
    if (!file) return;
    set({
      activeFileId: fileId,
      editorCode: file.content ?? '',
      editorLanguage: file.language || 'javascript',
      analysis: analysisByFile[fileId] || null,
    });
  },

  openTab: (fileId) => {
    const { openTabs } = get();
    if (!openTabs.includes(fileId)) {
      set({ openTabs: [...openTabs, fileId] });
    }
  },

  closeTab: (fileId) => {
    const { openTabs, activeFileId, files, analysisByFile } = get();
    const newTabs = openTabs.filter((id) => id !== fileId);
    let newActive = activeFileId;
    if (activeFileId === fileId) {
      const idx = openTabs.indexOf(fileId);
      newActive = newTabs[idx] ?? newTabs[idx - 1] ?? null;
    }
    const nextState = { openTabs: newTabs };
    if (newActive !== activeFileId) {
      nextState.activeFileId = newActive;
      if (newActive) {
        const f = files.find((fi) => (fi.id || fi._id) === newActive);
        if (f) {
          nextState.editorCode = f.content ?? '';
          nextState.editorLanguage = f.language || 'javascript';
          nextState.analysis = analysisByFile[newActive] || null;
        }
      } else {
        nextState.analysis = null;
      }
    }
    set(nextState);
  },

  updateCode: (code) =>
    set((state) => ({
      editorCode: code,
      isDirty: true,
      files: state.files.map((f) =>
        (f.id || f._id) === state.activeFileId ? { ...f, content: code } : f
      ),
    })),

  setExecution: (execution) => set({ execution, isExecuting: false }),

  setAnalysis: (analysis) =>
    set((state) => ({
      analysis,
      isAnalyzing: false,
      analysisByFile: state.activeFileId
        ? { ...state.analysisByFile, [state.activeFileId]: analysis }
        : state.analysisByFile,
    })),

  setDebugSession: (debugSession) => set({ debugSession }),

  setIsExecuting: (v) => set({ isExecuting: v }),
  setIsAnalyzing: (v) => set({ isAnalyzing: v }),

  appendTerminal: (line) =>
    set((state) => ({ terminalOutput: [...state.terminalOutput, line] })),

  clearTerminal: () => set({ terminalOutput: [] }),

  toggleTerminal: () => set((state) => ({ isTerminalOpen: !state.isTerminalOpen })),

  markSaved: () => set({ isDirty: false }),

  reset: () =>
    set({
      project: null, projectId: null,
      files: [], activeFileId: null, openTabs: [],
      editorCode: '', editorLanguage: 'javascript', isDirty: false,
      execution: null, isExecuting: false,
      analysis: null, analysisByFile: {}, debugSession: null, isAnalyzing: false,
      terminalOutput: [], isTerminalOpen: true,
    }),
}));
