
import React from 'react';
import { Language } from '../types';

interface LanguageSelectorProps {
  languages: Language[];
  selectedLanguages: string[];
  onChange: (selected: string[]) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ languages, selectedLanguages, onChange }) => {
  const handleCheckboxChange = (code: string) => {
    const currentIndex = selectedLanguages.indexOf(code);
    const newSelected = [...selectedLanguages];

    if (currentIndex === -1) {
      newSelected.push(code);
    } else {
      newSelected.splice(currentIndex, 1);
    }
    onChange(newSelected);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {languages.map((lang) => (
        <div key={lang.code}>
          <label
            className={`flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 ${
              selectedLanguages.includes(lang.code)
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            <input
              type="checkbox"
              checked={selectedLanguages.includes(lang.code)}
              onChange={() => handleCheckboxChange(lang.code)}
              className="form-checkbox h-5 w-5 text-purple-500 bg-gray-800 border-gray-600 rounded focus:ring-purple-600"
            />
            <span className="ml-3 font-medium">{lang.name}</span>
          </label>
        </div>
      ))}
    </div>
  );
};

export default LanguageSelector;
