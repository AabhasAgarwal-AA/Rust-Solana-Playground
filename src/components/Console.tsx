import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConsoleEntry {
  id: string;
  type: 'output' | 'error' | 'info';
  message: string;
  timestamp: Date;
}

interface ConsoleProps {
  entries: ConsoleEntry[];
  onClear: () => void;
}

const Console = ({ entries, onClear }: ConsoleProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const getEntryColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'text-destructive';
      case 'info':
        return 'text-primary';
      default:
        return 'text-foreground';
    }
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  return (
    <div className="h-full flex flex-col bg-console border-t border-border">
      {/* Console Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-toolbar border-b border-border">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Console</span>
          {entries.length > 0 && (
            <span className="text-xs text-muted-foreground">
              ({entries.length} {entries.length === 1 ? 'entry' : 'entries'})
            </span>
          )}
        </div>
        <Button 
          variant="toolbar" 
          size="sm" 
          onClick={onClear}
          className="h-6 px-2"
        >
          <X className="w-3 h-3" />
          Clear
        </Button>
      </div>

      {/* Console Output */}
      <ScrollArea className="flex-1">
        <div ref={scrollRef} className="p-4 space-y-2 console-output">
          {entries.length === 0 ? (
            <div className="text-muted-foreground text-sm italic">
              Console output will appear here when you run your code...
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="flex gap-3 text-sm">
                <span className="text-muted-foreground text-xs font-mono flex-shrink-0 mt-0.5">
                  {formatTimestamp(entry.timestamp)}
                </span>
                <div className={`flex-1 ${getEntryColor(entry.type)} whitespace-pre-wrap break-words`}>
                  {entry.message}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default Console;