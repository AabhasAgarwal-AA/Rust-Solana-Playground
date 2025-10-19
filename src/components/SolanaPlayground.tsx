import { useState, useCallback, useRef, useEffect } from 'react';
import Split from 'react-split';
import CodeEditor from './CodeEditor';
import Console from './Console';
import Toolbar from './Toolbar';
import FileExplorer from './FileExplorer';
import useFileSystem from '@/hooks/useFileSystem';
import { compileSolanaCode, executeSolanaProgram, DEFAULT_SOLANA_CODE } from '@/utils/solanaCompiler';
import { useToast } from '@/hooks/use-toast';

interface ConsoleEntry {
  id: string;
  type: 'output' | 'error' | 'info';
  message: string;
  timestamp: Date;
}

const SolanaPlayground = () => {
  const {
    fileSystem,
    updateFileContent,
  } = useFileSystem();
  
  const [editorContent, setEditorContent] = useState('');
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get current file content
  const currentFile = fileSystem.currentFileId ? fileSystem.files[fileSystem.currentFileId] : null;
  const currentFileName = currentFile?.name || 'No file selected';

  // Sync editor content with current file
  useEffect(() => {
    if (currentFile && currentFile.type === 'file') {
      setEditorContent(currentFile.content || '');
      setHasUnsavedChanges(false);
    }
  }, [currentFile]);

  const addConsoleEntry = useCallback((type: 'output' | 'error' | 'info', message: string) => {
    const entry: ConsoleEntry = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date()
    };
    setConsoleEntries(prev => [...prev, entry]);
  }, []);

  const handleCodeChange = useCallback((newCode: string | undefined) => {
    if (newCode !== undefined) {
      setEditorContent(newCode);
      setHasUnsavedChanges(true);
    }
  }, []);

  const handleFileSelect = useCallback((content: string) => {
    setEditorContent(content);
    setHasUnsavedChanges(false);
  }, []);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    addConsoleEntry('info', '🚀 Starting compilation and execution...');
    
    try {
      // Use current editor content for execution
      const codeToRun = editorContent;
      
      // Compile first
      addConsoleEntry('info', '📦 Compiling Solana program...');
      const compilationResult = await compileSolanaCode(codeToRun);
      
      if (!compilationResult.success) {
        addConsoleEntry('error', compilationResult.error || 'Compilation failed');
        return;
      }
      
      addConsoleEntry('output', compilationResult.output || 'Compilation successful');
      
      // Show warnings if any
      if (compilationResult.warnings && compilationResult.warnings.length > 0) {
        compilationResult.warnings.forEach(warning => {
          addConsoleEntry('info', warning);
        });
      }
      
      // Execute program
      addConsoleEntry('info', '⚡ Executing program...');
      const executionResult = await executeSolanaProgram(codeToRun);
      
      if (!executionResult.success) {
        addConsoleEntry('error', executionResult.error || 'Execution failed');
        return;
      }
      
      if (executionResult.output) {
        addConsoleEntry('output', executionResult.output);
      }
      
      if (executionResult.logs) {
        executionResult.logs.forEach(log => {
          addConsoleEntry('output', log);
        });
      }
      
    } catch (error) {
      addConsoleEntry('error', `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
    }
  }, [editorContent, isRunning, addConsoleEntry]);

  const handleSave = useCallback(() => {
    if (fileSystem.currentFileId) {
      updateFileContent(fileSystem.currentFileId, editorContent);
      setHasUnsavedChanges(false);
      toast({
        title: "File saved",
        description: `${currentFileName} has been saved.`,
      });
    } else {
      toast({
        title: "No file selected",
        description: "Please select a file to save.",
        variant: "destructive",
      });
    }
  }, [editorContent, fileSystem.currentFileId, updateFileContent, currentFileName, toast]);

  const handleLoad = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

  const handleFileLoad = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setEditorContent(content);
      setHasUnsavedChanges(true);
      toast({
        title: "File loaded",
        description: `Loaded ${file.name} successfully.`,
      });
    };
    reader.readAsText(file);
  }, [toast]);

  const handleExport = useCallback(() => {
    if (!fileSystem.currentFileId) {
      toast({
        title: "No file selected",
        description: "Please select a file to export.",
        variant: "destructive",
      });
      return;
    }
    
    const blob = new Blob([editorContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "📤 File exported",
      description: `${currentFileName} has been downloaded.`,
    });
  }, [editorContent, fileSystem.currentFileId, currentFileName, toast]);

  const handleClearConsole = useCallback(() => {
    setConsoleEntries([]);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".rs,.txt"
        onChange={handleFileLoad}
        className="hidden"
      />
      
      {/* Toolbar */}
      <Toolbar
        onRun={handleRun}
        onSave={handleSave}
        onLoad={handleLoad}
        onExport={handleExport}
        isRunning={isRunning}
        hasUnsavedChanges={hasUnsavedChanges}
      />

      {/* Main Content - Split Layout */}
      <div className="flex-1 overflow-hidden">
        <Split
          sizes={[20, 80]}
          minSize={[200, 400]}
          direction="horizontal"
          className="h-full flex"
        >
          {/* File Explorer */}
          <div className="overflow-hidden">
            <FileExplorer
              onFileSelect={handleFileSelect}
              onFileChange={handleCodeChange}
              currentContent={editorContent}
            />
          </div>

          {/* Editor and Console */}
          <div className="overflow-hidden">
            <Split
              sizes={[70, 30]}
              minSize={[300, 200]}
              direction="vertical"
              className="h-full"
              style={{ display: 'flex', flexDirection: 'column' }}
            >
              {/* Code Editor */}
              <div className="bg-editor overflow-hidden">
                <CodeEditor
                  value={editorContent}
                  onChange={handleCodeChange}
                  language="rust"
                />
              </div>

              {/* Console */}
              <div className="overflow-hidden">
                <Console
                  entries={consoleEntries}
                  onClear={handleClearConsole}
                />
              </div>
            </Split>
          </div>
        </Split>
      </div>
    </div>
  );
};

export default SolanaPlayground;