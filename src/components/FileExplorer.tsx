import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Plus, FileText, FolderPlus, Search } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import FileTreeNode from './FileTreeNode';
import useFileSystem, { type FileNode } from '@/hooks/useFileSystem';

interface FileExplorerProps {
  onFileSelect: (content: string) => void;
  onFileChange: (content: string) => void;
  currentContent: string;
}

const FileExplorer = ({ onFileSelect, onFileChange, currentContent }: FileExplorerProps) => {
  const {
    fileSystem,
    createFile,
    createFolder,
    deleteNode,
    updateFileContent,
    setCurrentFile,
    renameNode,
  } = useFileSystem();

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const handleToggleFolder = (id: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleSelectFile = (id: string) => {
    const file = fileSystem.files[id];
    if (file && file.type === 'file') {
      // Save current file before switching
      if (fileSystem.currentFileId) {
        updateFileContent(fileSystem.currentFileId, currentContent);
      }
      
      setCurrentFile(id);
      onFileSelect(file.content || '');
    }
  };

  const handleCreateFile = (parentId?: string) => {
    const name = prompt('Enter file name:', 'new-file.rs');
    if (name && name.trim()) {
      createFile(name.trim(), parentId);
    }
  };

  const handleCreateFolder = (parentId?: string) => {
    const name = prompt('Enter folder name:', 'new-folder');
    if (name && name.trim()) {
      createFolder(name.trim(), parentId);
    }
  };

  const handleDelete = (id: string) => {
    const node = fileSystem.files[id];
    if (node && confirm(`Are you sure you want to delete "${node.name}"?`)) {
      deleteNode(id);
    }
  };

  const getCurrentFileName = () => {
    if (fileSystem.currentFileId) {
      const currentFile = fileSystem.files[fileSystem.currentFileId];
      return currentFile?.name || 'Untitled';
    }
    return 'No file selected';
  };

  // Filter files based on search query
  const filterNodes = (nodes: string[]): FileNode[] => {
    return nodes
      .map(id => fileSystem.files[id])
      .filter(node => node && node.name.toLowerCase().includes(searchQuery.toLowerCase()));
  };

  const rootNodes = searchQuery 
    ? filterNodes(Object.keys(fileSystem.files))
    : fileSystem.rootIds.map(id => fileSystem.files[id]).filter(Boolean);

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      {/* Header */}
      <div className="px-3 py-2 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-foreground">Explorer</h2>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <Plus className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleCreateFile()}>
                <FileText className="w-4 h-4 mr-2" />
                New File
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCreateFolder()}>
                <FolderPlus className="w-4 h-4 mr-2" />
                New Folder
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-7 pl-7 text-xs"
          />
        </div>
      </div>

      {/* Current File Info */}
      {fileSystem.currentFileId && (
        <div className="px-3 py-2 bg-muted/30 border-b border-border">
          <div className="text-xs text-muted-foreground">Current file:</div>
          <div className="text-sm font-medium text-foreground truncate">
            {getCurrentFileName()}
          </div>
        </div>
      )}

      {/* File Tree */}
      <ScrollArea className="flex-1">
        <div className="py-1">
          {rootNodes.length === 0 ? (
            <div className="px-3 py-4 text-sm text-muted-foreground text-center">
              {searchQuery ? 'No files found' : 'No files yet'}
            </div>
          ) : (
            rootNodes.map((node) => (
              <FileTreeNode
                key={node.id}
                node={node}
                currentFileId={fileSystem.currentFileId}
                expandedFolders={expandedFolders}
                onToggleFolder={handleToggleFolder}
                onSelectFile={handleSelectFile}
                onCreateFile={handleCreateFile}
                onCreateFolder={handleCreateFolder}
                onDelete={handleDelete}
                onRename={renameNode}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default FileExplorer;