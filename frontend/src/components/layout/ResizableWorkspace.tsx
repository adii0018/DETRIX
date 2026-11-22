import React from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { GripVertical, GripHorizontal } from 'lucide-react';

export interface ResizableWorkspaceProps {
  orientation?: 'horizontal' | 'vertical';
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  defaultLayout?: [number, number];
  minLeftSize?: number;
  minRightSize?: number;
  className?: string;
}

export const ResizableWorkspace: React.FC<ResizableWorkspaceProps> = ({
  orientation = 'horizontal',
  leftPanel,
  rightPanel,
  defaultLayout = [65, 35],
  minLeftSize = 30,
  minRightSize = 20,
  className = '',
}) => {
  return (
    <div className={`w-full h-full min-h-[500px] overflow-hidden rounded-xl border border-border-dark bg-surface/50 ${className}`}>
      <Group orientation={orientation} className="h-full">
        {/* Primary / Left / Top Panel */}
        <Panel
          id="workspace-primary-panel"
          defaultSize={defaultLayout[0]}
          minSize={minLeftSize}
          className="overflow-hidden flex flex-col"
        >
          {leftPanel}
        </Panel>

        {/* Separator / Resize Handle */}
        <Separator
          className={`flex items-center justify-center bg-border-dark/60 hover:bg-neon-cyan/50 transition-colors cursor-col-resize select-none ${
            orientation === 'horizontal' ? 'w-2 h-full' : 'h-2 w-full cursor-row-resize'
          }`}
        >
          {orientation === 'horizontal' ? (
            <GripVertical className="w-3 h-3 text-text-muted/60" aria-hidden="true" />
          ) : (
            <GripHorizontal className="w-3 h-3 text-text-muted/60" aria-hidden="true" />
          )}
        </Separator>

        {/* Secondary / Right / Bottom Panel */}
        <Panel
          id="workspace-secondary-panel"
          defaultSize={defaultLayout[1]}
          minSize={minRightSize}
          className="overflow-hidden flex flex-col"
        >
          {rightPanel}
        </Panel>
      </Group>
    </div>
  );
};
