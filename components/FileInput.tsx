
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UploadIcon } from './icons';

interface FileInputProps {
  onFileChange: (file: File | null) => void;
  file: File | null;
}

const FileInput: React.FC<FileInputProps> = ({ onFileChange, file }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let url: string | null = null;
    if (file) {
      url = URL.createObjectURL(file);
      setFileUrl(url);
    }
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
        setFileUrl(null);
      }
    };
  }, [file]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileChange(e.dataTransfer.files[0]);
    }
  }, [onFileChange]);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileChange(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const formatBytes = (bytes: number, decimals = 2) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const dm = decimals < 0 ? 0 : decimals;
      const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  return (
    <div>
        <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/x-matroska,audio/mpeg,audio/wav,audio/mp4,audio/x-aac"
            className="hidden"
            onChange={handleChange}
        />
        {!file ? (
            <div
                className={`flex justify-center items-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${isDragging ? 'border-purple-400 bg-gray-700' : 'border-gray-600 hover:border-purple-400 hover:bg-gray-700/50'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={onButtonClick}
            >
                <div className="text-center">
                    <UploadIcon/>
                    <p className="mt-2 text-gray-400">
                        <span className="font-semibold text-purple-400">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Video (MP4, MOV, MKV) or Audio (MP3, WAV, M4A, AAC)</p>
                </div>
            </div>
        ) : (
            <div className="bg-gray-700/50 p-4 rounded-lg">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  {fileUrl && (
                    <div className="w-full sm:w-1/3">
                        {file.type.startsWith('video/') ? (
                            <video src={fileUrl} controls className="w-full rounded-lg aspect-video object-cover"></video>
                        ) : (
                            <audio src={fileUrl} controls className="w-full"></audio>
                        )}
                    </div>
                  )}
                  <div className="flex-1">
                      <p className="font-bold text-lg text-gray-100 break-all">{file.name}</p>
                      <p className="text-sm text-gray-400">{formatBytes(file.size)}</p>
                      <p className="text-sm text-gray-400">{file.type}</p>
                      <button onClick={() => onFileChange(null)} className="mt-4 text-sm text-pink-400 hover:text-pink-300">
                          Remove file
                      </button>
                  </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default FileInput;
