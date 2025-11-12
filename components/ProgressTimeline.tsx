
import React from 'react';
import { AppState } from '../types';
import { CheckCircleIcon, ExclamationCircleIcon, LoadingIcon } from './icons';

interface ProgressTimelineProps {
  stages: string[];
  currentStage: number;
  status: AppState;
}

const ProgressTimeline: React.FC<ProgressTimelineProps> = ({ stages, currentStage, status }) => {
  return (
    <div className="w-full py-4">
      <div className="flex">
        {stages.slice(1).map((stage, index) => {
          const stageNumber = index + 1;
          const isActive = stageNumber === currentStage;
          const isCompleted = stageNumber < currentStage;
          
          let statusIcon;
          if (isActive && status === 'processing') {
             statusIcon = <LoadingIcon />;
          } else if (isActive && status === 'error') {
             statusIcon = <div className="text-red-500"><ExclamationCircleIcon /></div>;
          } else if (isCompleted || (isActive && status === 'completed')) {
             statusIcon = <div className="text-green-400"><CheckCircleIcon /></div>;
          } else {
             statusIcon = <div className="w-6 h-6 bg-gray-600 rounded-full border-2 border-gray-500"></div>
          }

          return (
            <React.Fragment key={stage}>
              <div className="flex flex-col items-center">
                {statusIcon}
                <p className={`text-xs text-center mt-2 ${isCompleted || isActive ? 'text-gray-200 font-semibold' : 'text-gray-500'}`}>{stage}</p>
              </div>
              {index < stages.length - 2 && (
                <div className={`flex-1 h-1 rounded self-start mt-2.5 ${isCompleted ? 'bg-purple-500' : 'bg-gray-700'}`}></div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressTimeline;
