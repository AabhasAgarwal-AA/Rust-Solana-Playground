import { Play, Save, FolderOpen, Download, Settings, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface ToolbarProps {
  onRun: () => void;
  onSave: () => void;
  onLoad: () => void;
  onExport: () => void;
  isRunning: boolean;
  hasUnsavedChanges: boolean;
}

const Toolbar = ({ onRun, onSave, onLoad, onExport, isRunning, hasUnsavedChanges }: ToolbarProps) => {
  return (
    <div className="h-12 bg-toolbar border-b border-border flex items-center px-4 gap-2">
      {/* Logo/Title */}
      <div className="flex items-center gap-2 mr-4">
        <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
          <Code2 className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-foreground">Solana Playground</h1>
        </div>
      </div>

      <Separator orientation="vertical" className="h-6" />

      {/* Primary Actions */}
      <Button 
        variant="run" 
        onClick={onRun} 
        disabled={isRunning}
        className="gap-2"
      >
        <Play className="w-4 h-4" />
        {isRunning ? 'Running...' : 'Run'}
      </Button>

      <Button 
        variant="save" 
        onClick={onSave}
        className="gap-2 relative"
      >
        <Save className="w-4 h-4" />
        Save
        {hasUnsavedChanges && (
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
        )}
      </Button>

      <Separator orientation="vertical" className="h-6" />

      {/* File Actions */}
      <Button variant="toolbar" onClick={onLoad} className="gap-2">
        <FolderOpen className="w-4 h-4" />
        Load
      </Button>

      <Button variant="toolbar" onClick={onExport} className="gap-2">
        <Download className="w-4 h-4" />
        Export
      </Button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Settings */}
      <Button variant="toolbar" className="gap-2">
        <Settings className="w-4 h-4" />
      </Button>
    </div>
  );
};

export default Toolbar;