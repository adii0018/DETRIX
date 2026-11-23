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
    <div className={`w-full h-full min-h-[550px] overflow-hidden rounded-2xl border-1.5 border-[#121110] bg-[#FAF7F0] shadow-[4px_4px_0px_#121110] ${className}`}>
      <Group orientation={orientation} className="h-full">
        {/* Primary / Left / Top Panel */}
        <Panel
          id="workspace-primary-panel"
          defaultSize={defaultLayout[0]}
          minSize={minLeftSize}
          className="overflow-hidden flex flex-col bg-[#FAF7F0]"
        >
          {leftPanel}
        </Panel>

        {/* Tactile Separator / Drag Handle */}
        <Separator
          className={`group relative flex items-center justify-center bg-[#E7E2D5] hover:bg-[#FF4A1C] transition-colors cursor-col-resize select-none z-20 ${
            orientation === 'horizontal' ? 'w-3 h-full border-x border-[#121110]' : 'h-3 w-full border-y border-[#121110] cursor-row-resize'
          }`}
        >
          <div className="w-4 h-7 rounded-md bg-[#FAF7F0] border border-[#121110] shadow-[1px_1px_0px_#121110] flex items-center justify-center group-hover:border-[#121110] group-hover:scale-110 transition-transform">
            {orientation === 'horizontal' ? (
              <GripVertical className="w-2.5 h-2.5 text-[#121110]" aria-hidden="true" />
            ) : (
              <GripHorizontal className="w-2.5 h-2.5 text-[#121110]" aria-hidden="true" />
            )}
          </div>
        </Separator>

        {/* Secondary / Right / Bottom Panel */}
        <Panel
          id="workspace-secondary-panel"
          defaultSize={defaultLayout[1]}
          minSize={minRightSize}
          className="overflow-hidden flex flex-col bg-[#FAF7F0]"
        >
          {rightPanel}
        </Panel>
      </Group>
    </div>
  );
};
