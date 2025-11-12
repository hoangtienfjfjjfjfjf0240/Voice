
import React, { useState, useRef, useEffect } from 'react';
import { ProcessingResult } from '../types';
import { PlayIcon, StopIcon } from './icons';

interface ResultsTableProps {
  results: ProcessingResult[];
}

const ResultsTable: React.FC<ResultsTableProps> = ({ results }) => {
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [currentlyPlayingIndex, setCurrentlyPlayingIndex] = useState<number | null>(null);
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([]);

  useEffect(() => {
    // Reset refs array when results change
    audioRefs.current = audioRefs.current.slice(0, results.length);
  }, [results]);

  const handlePlayAll = () => {
    if (results.length === 0) return;
    setIsPlayingAll(true);
    setCurrentlyPlayingIndex(0);
    audioRefs.current[0]?.play();
  };

  const handleStopAll = () => {
    if (currentlyPlayingIndex !== null) {
      audioRefs.current[currentlyPlayingIndex]?.pause();
      audioRefs.current[currentlyPlayingIndex]!.currentTime = 0;
    }
    setIsPlayingAll(false);
    setCurrentlyPlayingIndex(null);
  };
  
  const handleTrackEnd = (index: number) => {
    if (isPlayingAll) {
      const nextIndex = index + 1;
      if (nextIndex < results.length) {
        setCurrentlyPlayingIndex(nextIndex);
        audioRefs.current[nextIndex]?.play();
      } else {
        // End of playlist
        handleStopAll();
      }
    } else {
       setCurrentlyPlayingIndex(null);
    }
  };

  const handlePlaySingle = (index: number) => {
     handleStopAll(); // Stop any "play all" sequence
     setCurrentlyPlayingIndex(index);
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button
          onClick={isPlayingAll ? handleStopAll : handlePlayAll}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-colors disabled:opacity-50"
          disabled={results.length === 0}
        >
          {isPlayingAll ? <><StopIcon /> Stop</> : <><PlayIcon /> Play All</>}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-700/50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                Language
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                Translated Text
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                Playback
              </th>
            </tr>
          </thead>
          <tbody className="bg-gray-800 divide-y divide-gray-700">
            {results.map((result, index) => (
              <tr 
                key={result.language} 
                className={currentlyPlayingIndex === index ? 'bg-purple-900/50' : ''}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-200">{result.language.toUpperCase()}</td>
                <td className="px-6 py-4 whitespace-pre-wrap text-sm text-gray-300">{result.text}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                  <audio
                    ref={(el) => (audioRefs.current[index] = el)}
                    controls
                    src={result.audioUrl}
                    className="w-full max-w-xs"
                    onEnded={() => handleTrackEnd(index)}
                    onPlay={() => handlePlaySingle(index)}
                    onPause={() => { if(currentlyPlayingIndex === index && !isPlayingAll) setCurrentlyPlayingIndex(null)}}
                  ></audio>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultsTable;
