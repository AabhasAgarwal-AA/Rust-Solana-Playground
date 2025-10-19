import { useState, useCallback } from 'react';

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  children?: FileNode[];
  parentId?: string;
}

export interface FileSystemState {
  files: Record<string, FileNode>;
  rootIds: string[];
  currentFileId: string | null;
}

const DEFAULT_FILE_CONTENT = `use solana_program::{
    account_info::{next_account_info, AccountInfo},
    entrypoint,
    entrypoint::ProgramResult,
    msg,
    program_error::ProgramError,
    pubkey::Pubkey,
};

// Declare and export the program's entrypoint
entrypoint!(process_instruction);

// Program entrypoint's implementation
pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    msg!("Hello from {}!", program_id);
    Ok(())
}`;

function useFileSystem() {
  const [fileSystem, setFileSystem] = useState<FileSystemState>(() => {
    try {
      const saved = localStorage.getItem('solana-playground-filesystem');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading file system:', error);
    }
    
    // Default file system
    const defaultFile: FileNode = {
      id: 'main-rs',
      name: 'main.rs',
      type: 'file',
      content: DEFAULT_FILE_CONTENT,
    };
    
    return {
      files: { [defaultFile.id]: defaultFile },
      rootIds: [defaultFile.id],
      currentFileId: defaultFile.id,
    };
  });

  const saveFileSystem = useCallback((newFileSystem: FileSystemState) => {
    setFileSystem(newFileSystem);
    localStorage.setItem('solana-playground-filesystem', JSON.stringify(newFileSystem));
  }, []);

  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const createFile = useCallback((name: string, parentId?: string) => {
    const id = generateId();
    const newFile: FileNode = {
      id,
      name,
      type: 'file',
      content: '',
      parentId,
    };

    setFileSystem(current => {
      const newFiles = { ...current.files, [id]: newFile };
      let newRootIds = [...current.rootIds];

      if (parentId) {
        const parent = current.files[parentId];
        if (parent && parent.type === 'folder') {
          newFiles[parentId] = {
            ...parent,
            children: [...(parent.children || []), newFile],
          };
        }
      } else {
        newRootIds.push(id);
      }

      const newFileSystem = {
        files: newFiles,
        rootIds: newRootIds,
        currentFileId: id,
      };
      
      localStorage.setItem('solana-playground-filesystem', JSON.stringify(newFileSystem));
      return newFileSystem;
    });
  }, []);

  const createFolder = useCallback((name: string, parentId?: string) => {
    const id = generateId();
    const newFolder: FileNode = {
      id,
      name,
      type: 'folder',
      children: [],
      parentId,
    };

    setFileSystem(current => {
      const newFiles = { ...current.files, [id]: newFolder };
      let newRootIds = [...current.rootIds];

      if (parentId) {
        const parent = current.files[parentId];
        if (parent && parent.type === 'folder') {
          newFiles[parentId] = {
            ...parent,
            children: [...(parent.children || []), newFolder],
          };
        }
      } else {
        newRootIds.push(id);
      }

      const newFileSystem = {
        files: newFiles,
        rootIds: newRootIds,
        currentFileId: current.currentFileId,
      };
      
      localStorage.setItem('solana-playground-filesystem', JSON.stringify(newFileSystem));
      return newFileSystem;
    });
  }, []);

  const deleteNode = useCallback((id: string) => {
    setFileSystem(current => {
      const newFiles = { ...current.files };
      const nodeToDelete = newFiles[id];
      
      if (!nodeToDelete) return current;

      // Remove from parent or root
      if (nodeToDelete.parentId) {
        const parent = newFiles[nodeToDelete.parentId];
        if (parent && parent.children) {
          newFiles[nodeToDelete.parentId] = {
            ...parent,
            children: parent.children.filter(child => child.id !== id),
          };
        }
      }

      // Remove from root if it's a root node
      const newRootIds = current.rootIds.filter(rootId => rootId !== id);

      // Recursively delete children if it's a folder
      const deleteRecursively = (nodeId: string) => {
        const node = newFiles[nodeId];
        if (node && node.type === 'folder' && node.children) {
          node.children.forEach(child => deleteRecursively(child.id));
        }
        delete newFiles[nodeId];
      };

      deleteRecursively(id);

      // If we're deleting the current file, switch to another file
      let newCurrentFileId = current.currentFileId;
      if (current.currentFileId === id) {
        const remainingFiles = Object.values(newFiles).filter(f => f.type === 'file');
        newCurrentFileId = remainingFiles.length > 0 ? remainingFiles[0].id : null;
      }

      const newFileSystem = {
        files: newFiles,
        rootIds: newRootIds,
        currentFileId: newCurrentFileId,
      };
      
      localStorage.setItem('solana-playground-filesystem', JSON.stringify(newFileSystem));
      return newFileSystem;
    });
  }, []);

  const updateFileContent = useCallback((id: string, content: string) => {
    setFileSystem(current => {
      const file = current.files[id];
      if (!file || file.type !== 'file') return current;

      const newFileSystem = {
        ...current,
        files: {
          ...current.files,
          [id]: { ...file, content },
        },
      };
      
      localStorage.setItem('solana-playground-filesystem', JSON.stringify(newFileSystem));
      return newFileSystem;
    });
  }, []);

  const setCurrentFile = useCallback((id: string) => {
    setFileSystem(current => {
      const newFileSystem = { ...current, currentFileId: id };
      localStorage.setItem('solana-playground-filesystem', JSON.stringify(newFileSystem));
      return newFileSystem;
    });
  }, []);

  const renameNode = useCallback((id: string, newName: string) => {
    setFileSystem(current => {
      const node = current.files[id];
      if (!node) return current;

      const newFileSystem = {
        ...current,
        files: {
          ...current.files,
          [id]: { ...node, name: newName },
        },
      };
      
      localStorage.setItem('solana-playground-filesystem', JSON.stringify(newFileSystem));
      return newFileSystem;
    });
  }, []);

  return {
    fileSystem,
    createFile,
    createFolder,
    deleteNode,
    updateFileContent,
    setCurrentFile,
    renameNode,
  };
}

export default useFileSystem;