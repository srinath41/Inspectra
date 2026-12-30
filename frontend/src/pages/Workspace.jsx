import React, { useEffect, useCallback, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PageLoader } from '../components/loading/InspectraLoader';

import { useWorkspaceStore } from '../store/workspaceStore';
import { useUIStore } from '../store/uiStore';
import { projectService } from '../services/projectService';
import { executionService } from '../services/executionService';
import { aiService } from '../services/aiService';

import WorkspaceSidebar from '../components/editor/WorkspaceSidebar';
import WorkspaceEditor from '../components/editor/WorkspaceEditor';
import WorkspaceToolbar from '../components/editor/WorkspaceToolbar';
import TabBar from '../components/editor/TabBar';
import TerminalPanel from '../components/editor/TerminalPanel';
import AiPanel from '../components/editor/AiPanel';

/**
 * Language → default file name
 */
const LANG_FILE_MAP = {
  javascript: 'main.js',
  typescript: 'main.ts',
  python: 'main.py',
  java: 'script.java',
  go: 'main.go',
  rust: 'main.rs',
  csharp: 'Program.cs',
};

const LANG_DEFAULTS = {
  javascript: '// Welcome to Inspectra!\nconsole.log("Hello, World!");\n',
  typescript: '// Welcome to Inspectra!\nconst greet = (name: string): string => "Hello, " + name + "!";\nconsole.log(greet("World"));\n',
  python: '# Welcome to Inspectra!\nprint("Hello, World!")\n',
  java: '// Welcome to Inspectra!\npublic class script {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n',
  go: '// Welcome to Inspectra!\npackage main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}\n',
  rust: '// Welcome to Inspectra!\nfn main() {\n    println!("Hello, World!");\n}\n',
  csharp: '// Welcome to Inspectra!\nConsole.WriteLine("Hello, World!");\n',
};

const isValidObjectId = (id) => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

/**
 * Workspace — the main AI-powered IDE page.
 * Layout: [Sidebar] | [TabBar + Editor + Terminal] | [AI Panel]
 */
export default function Workspace() {
  const { workspaceId } = useParams();
  const autoSaveTimer = useRef(null);
  const workspaceSaveTimer = useRef(null);
  const centerColumnRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [terminalHeightPct, setTerminalHeightPct] = useState(35);

  const {
    project, files, activeFileId, openTabs, editorCode, editorLanguage,
    isDirty, isExecuting, isAnalyzing,
    setProject, setFiles, setActiveFile, openTab,
    updateCode, setExecution, setAnalysis, setIsExecuting, setIsAnalyzing,
    appendTerminal, clearTerminal, markSaved, setDebugSession,
    isTerminalOpen, toggleTerminal, reset,
  } = useWorkspaceStore();

  const { aiPanelOpen, aiTab, sidebarOpen, toggleAiPanel, setAiTab } = useUIStore();

  // Reset store cleanly when switching workspaces or unmounting
  useEffect(() => {
    return () => {
      clearTimeout(autoSaveTimer.current);
      clearTimeout(workspaceSaveTimer.current);
      reset();
    };
  }, [workspaceId, reset]);

  // Load workspace/project + saved state on mount
  useEffect(() => {
    let cancelled = false;
    setWorkspaceReady(false);

    const load = async () => {
      setLoading(true);
      try {
        const [proj, projFiles, savedState] = await Promise.all([
          projectService.get(workspaceId),
          projectService.getFiles(workspaceId),
          projectService.getWorkspaceState(workspaceId).catch(() => null),
        ]);

        if (cancelled) return;
        setProject(proj);

        const normalized = projFiles.map((f) => ({ ...f, id: f._id || f.id }));
        setFiles(normalized);

        if (normalized.length > 0) {
          const validIds = new Set(normalized.map((f) => f.id));
          const restoredTabs = (savedState?.openTabs || []).filter((id) => validIds.has(id));
          const restoredActive = savedState?.activeFileId && validIds.has(savedState.activeFileId)
            ? savedState.activeFileId
            : (restoredTabs[0] || normalized[0].id);

          if (restoredTabs.length > 0) {
            restoredTabs.forEach((id) => openTab(id));
          } else {
            openTab(restoredActive);
          }
          setActiveFile(restoredActive);

          if (savedState && typeof savedState.isTerminalOpen === 'boolean') {
            if (useWorkspaceStore.getState().isTerminalOpen !== savedState.isTerminalOpen) {
              toggleTerminal();
            }
          }
          if (savedState && typeof savedState.aiPanelOpen === 'boolean') {
            if (useUIStore.getState().aiPanelOpen !== savedState.aiPanelOpen) {
              toggleAiPanel();
            }
          }
          if (savedState?.aiTab) {
            setAiTab(savedState.aiTab);
          }
        } else {
          // New project — create a language-appropriate starter file
          const lang = proj.language || 'javascript';
          const fileName = LANG_FILE_MAP[lang] || 'main.txt';
          const content = LANG_DEFAULTS[lang] || `# New ${lang} file\n`;

          try {
            const created = await projectService.saveFile(workspaceId, {
              name: fileName, path: fileName, language: lang, content,
            });
            const createdFile = { ...created, id: created._id || created.id };
            setFiles([createdFile]);
            setActiveFile(createdFile.id);
            openTab(createdFile.id);
          } catch (e) {
            console.error('Could not create default file', e);
          }
        }
      } catch {
        if (cancelled) return;
        // Workspace doesn't exist yet — bootstrap a local session
        setProject({ _id: workspaceId, id: workspaceId, name: 'Workspace', language: 'javascript' });
        const fallback = {
          id: 'default', _id: 'default',
          name: 'main.js', path: 'main.js',
          language: 'javascript',
          content: LANG_DEFAULTS.javascript,
        };
        setFiles([fallback]);
        setActiveFile('default');
        openTab('default');
      } finally {
        if (!cancelled) {
          setLoading(false);
          setWorkspaceReady(true);
        }
      }
    };

    load();
    return () => { cancelled = true; };
  }, [workspaceId, openTab, setActiveFile, setFiles, setProject, toggleTerminal, toggleAiPanel, setAiTab]);

  // Auto-save file content with debounce (skip virtual 'default' file)
  useEffect(() => {
    if (!isDirty || !activeFileId || activeFileId === 'default' || !isValidObjectId(workspaceId)) return;
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      try {
        await projectService.updateFile(workspaceId, activeFileId, {
          content: editorCode,
          language: editorLanguage,
        });
        markSaved();
      } catch { /* silent */ }
    }, 1500);
    return () => clearTimeout(autoSaveTimer.current);
  }, [editorCode, editorLanguage, isDirty, activeFileId, workspaceId, markSaved]);

  // Debounced workspace UI state persistence
  useEffect(() => {
    if (!workspaceReady || !isValidObjectId(workspaceId)) return;
    clearTimeout(workspaceSaveTimer.current);
    workspaceSaveTimer.current = setTimeout(() => {
      const persistedTabs = openTabs.filter((id) => id !== 'default');
      projectService.saveWorkspaceState(workspaceId, {
        openTabs: persistedTabs,
        activeFileId: activeFileId === 'default' ? null : activeFileId,
        isTerminalOpen,
        aiPanelOpen,
        aiTab,
      }).catch(() => { /* non-fatal */ });
    }, 800);
    return () => clearTimeout(workspaceSaveTimer.current);
  }, [workspaceReady, workspaceId, openTabs, activeFileId, isTerminalOpen, aiPanelOpen, aiTab]);

  /** Drag-resize handler for the terminal split handle */
  const handleResizeMouseDown = useCallback((e) => {
    e.preventDefault();
    const container = centerColumnRef.current;
    if (!container) return;

    const startY = e.clientY;
    const startPct = terminalHeightPct;
    const containerHeight = container.getBoundingClientRect().height || 1;

    const onMove = (moveEvent) => {
      const deltaY = startY - moveEvent.clientY;
      const nextPct = startPct + (deltaY / containerHeight) * 100;
      setTerminalHeightPct(Math.max(15, Math.min(60, nextPct)));
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [terminalHeightPct]);

  /** AI debug session */
  const handleDebugSession = useCallback(async (executionResult) => {
    try {
      const session = await aiService.debugSession({
        code: editorCode, language: editorLanguage,
        runtimeOutput: executionResult?.output || '',
        stackTrace: executionResult?.error || '',
        executionLogs: [], previousRuns: [],
      });
      setDebugSession(session);
      if (!useUIStore.getState().aiPanelOpen) {
        useUIStore.getState().toggleAiPanel();
      }
      useUIStore.getState().setAiTab('debug');
    } catch { /* silent */ }
  }, [editorCode, editorLanguage, setDebugSession]);

  /** Run code */
  const handleRun = useCallback(async () => {
    if (isExecuting) return;
    setIsExecuting(true);
    clearTerminal();

    if (!useWorkspaceStore.getState().isTerminalOpen) {
      useWorkspaceStore.getState().toggleTerminal();
    }

    appendTerminal(`Running ${editorLanguage}...`);

    try {
      const result = await executionService.execute({ code: editorCode, language: editorLanguage });
      setExecution(result);

      if (result.output) {
        result.output.split('\n').filter(Boolean).forEach((line) => appendTerminal(line));
      }
      if (result.error) {
        appendTerminal(`\x1b[31m${result.error}\x1b[0m`);
      }
      if (!result.error) {
        appendTerminal(`\x1b[32mExited with code ${result.exitCode ?? 0}\x1b[0m`);
      }

      // Save run to history with THIS file's analysis only (fixes BUG-QA-006)
      const currentFileAnalysis = useWorkspaceStore.getState().analysisByFile[activeFileId] || null;
      try {
        await executionService.saveRun({
          code: editorCode,
          language: editorLanguage,
          analysis: currentFileAnalysis,
          output: result.output,
          error: result.error,
          projectId: isValidObjectId(workspaceId) ? workspaceId : null,
        });
      } catch { /* non-fatal */ }

      // Auto-trigger AI debug on failure
      if (result.error) {
        appendTerminal('\x1b[33mDiagnosing runtime error...\x1b[0m');
        handleDebugSession(result);
      }
    } catch (err) {
      toast.error('Execution failed');
      appendTerminal(`\x1b[31mExecution error: ${err.message}\x1b[0m`);
      setIsExecuting(false);
    }
  }, [editorCode, editorLanguage, activeFileId, isExecuting, workspaceId, appendTerminal, clearTerminal, handleDebugSession, setExecution, setIsExecuting]);

  /** AI analysis */
  const handleAnalyze = useCallback(async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    appendTerminal('Running code analysis...');

    try {
      const activeFile = files.find((f) => f.id === activeFileId);
      const result = await aiService.analyze({
        code: editorCode,
        language: editorLanguage,
        context: { fileName: activeFile?.path },
        projectId: isValidObjectId(workspaceId) ? workspaceId : undefined,
      });
      setAnalysis(result);
      appendTerminal(`\x1b[32mAnalysis completed — Score: ${result.score}/100\x1b[0m`);
      toast.success(`Analysis completed (${result.bugs?.length ?? 0} findings)`);

      if (!useUIStore.getState().aiPanelOpen) {
        useUIStore.getState().toggleAiPanel();
      }
      useUIStore.getState().setAiTab('analysis');
    } catch {
      toast.error('AI analysis failed');
      appendTerminal('\x1b[31mAI analysis error\x1b[0m');
      setIsAnalyzing(false);
    }
  }, [editorCode, editorLanguage, activeFileId, files, workspaceId, appendTerminal, isAnalyzing, setAnalysis, setIsAnalyzing]);

  if (loading) {
    return <PageLoader label="Loading workspace..." />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      {/* Toolbar — fixed height */}
      <WorkspaceToolbar
        onRun={handleRun}
        onAnalyze={handleAnalyze}
        isExecuting={isExecuting}
        isAnalyzing={isAnalyzing}
        language={editorLanguage}
        isDirty={isDirty}
        projectName={project?.name}
      />

      {/* Main area — fills remaining height */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0, minWidth: 0, position: 'relative' }}>

        {/* Left Sidebar — docks on desktop, bounded overlay on compact viewports */}
        {sidebarOpen && (
          <div
            className="hidden md:block"
            style={{ width: '220px', minWidth: '160px', maxWidth: '320px', flexShrink: 0, overflow: 'hidden', borderRight: '1px solid var(--border-subtle)' }}
          >
            <WorkspaceSidebar />
          </div>
        )}
        {sidebarOpen && (
          <div
            className="md:hidden"
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width: 'min(240px, 85%)',
              zIndex: 35,
              background: 'var(--bg-secondary)',
              borderRight: '1px solid var(--border-strong)',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
            }}
          >
            <WorkspaceSidebar />
          </div>
        )}

        {/* Center: Editor + Terminal stacked */}
        <div ref={centerColumnRef} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minWidth: 0, maxWidth: '100%' }}>
          {/* Tab bar */}
          <TabBar />

          {/* Editor — fills available space */}
          <div style={{ flex: isTerminalOpen ? `1 1 ${100 - terminalHeightPct}%` : '1 1 100%', overflow: 'hidden', minHeight: '160px', position: 'relative', minWidth: 0 }}>
            <WorkspaceEditor onCodeChange={updateCode} />
          </div>

          {/* Resize handle */}
          {isTerminalOpen && (
            <div
              onMouseDown={handleResizeMouseDown}
              title="Drag to resize terminal"
              style={{ height: '5px', background: 'var(--border-subtle)', cursor: 'row-resize', flexShrink: 0 }}
              className="terminal-resize-handle transition-colors"
            />
          )}

          {/* Terminal */}
          {isTerminalOpen && (
            <div style={{ flex: `0 0 ${terminalHeightPct}%`, minHeight: '120px', maxHeight: '60%', overflow: 'hidden', borderTop: '1px solid var(--border-subtle)', minWidth: 0 }}>
              <TerminalPanel />
            </div>
          )}
        </div>

        {/* Right: AI Panel — docks on desktop, bounded overlay on narrow viewports */}
        {aiPanelOpen && (
          <div
            style={{
              width: 'min(340px, 100%)',
              minWidth: 0,
              maxWidth: '100%',
              flexShrink: 0,
              overflow: 'hidden',
              borderLeft: '1px solid var(--border-subtle)',
            }}
            className="hidden md:block"
          >
            <AiPanel onAnalyze={handleAnalyze} onDebug={handleDebugSession} />
          </div>
        )}
        {aiPanelOpen && (
          <div
            className="md:hidden"
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 40,
              background: 'var(--bg-secondary)',
              overflow: 'hidden',
            }}
          >
            <AiPanel onAnalyze={handleAnalyze} onDebug={handleDebugSession} />
          </div>
        )}
      </div>
    </div>
  );
}
