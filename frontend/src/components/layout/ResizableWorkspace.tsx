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
    <div className={`w-full h-full min-h-[550px] overflow-hidden rounded-xl border border-stone-200/90 bg-white shadow-xs ${className}`}>
      <Group orientation={orientation} className="h-full">
        {/* Primary / Left / Top Panel */}
        <Panel
          id="workspace-primary-panel"
          defaultSize={defaultLayout[0]}
          minSize={minLeftSize}
          className="overflow-hidden flex flex-col bg-white"
        >
          {leftPanel}
        </Panel>

        {/* Separator / Drag Handle */}
        <Separator
          className={`group relative flex items-center justify-center bg-stone-100 hover:bg-[#FF4A1C]/20 transition-colors cursor-col-resize select-none z-20 ${
            orientation === 'horizontal' ? 'w-2 h-full border-x border-stone-200/80' : 'h-2 w-full border-y border-stone-200/80 cursor-row-resize'
          }`}
        >
          <div className="w-3.5 h-6 rounded bg-white border border-stone-300 shadow-2xs flex items-center justify-center group-hover:border-[#FF4A1C]/50 transition-colors">
            {orientation === 'horizontal' ? (
              <GripVertical className="w-2.5 h-2.5 text-stone-400 group-hover:text-[#FF4A1C]" aria-hidden="true" />
            ) : (
              <GripHorizontal className="w-2.5 h-2.5 text-stone-400 group-hover:text-[#FF4A1C]" aria-hidden="true" />
            )}
          </div>
        </Separator>

        {/* Secondary / Right / Bottom Panel */}
        <Panel
          id="workspace-secondary-panel"
          defaultSize={defaultLayout[1]}
          minSize={minRightSize}
          className="overflow-hidden flex flex-col bg-white"
        >
          {rightPanel}
        </Panel>
      </Group>
    </div>
  );
};
