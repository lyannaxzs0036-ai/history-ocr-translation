import { useState, useRef, useEffect } from 'react'

const LANGUAGES = [
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'en', name: '英语', flag: '🇬🇧' },
  { code: 'fr', name: '法语', flag: '🇫🇷' },
  { code: 'de', name: '德语', flag: '🇩🇪' },
  { code: 'es', name: '西班牙语', flag: '🇪🇸' },
  { code: 'ja', name: '日语', flag: '🇯🇵' },
  { code: 'ru', name: '俄语', flag: '🇷🇺' },
  { code: 'ko', name: '韩语', flag: '🇰🇷' },
  { code: 'ar', name: '阿拉伯语', flag: '🇸🇦' },
  { code: 'la', name: '拉丁语', flag: '🇻🇦' },
  { code: 'el', name: '希腊语', flag: '🇬🇷' },
  { code: 'he', name: '希伯来语', flag: '🇮🇱' },
]

export default function LanguageSelector({ label, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  const getLanguage = (code) => LANGUAGES.find(lang => lang.code === code) || LANGUAGES[0]

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (code) => {
    onChange(code)
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-blue-700 dark:text-gray-blue-300 mb-2">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="btn-secondary flex items-center gap-2 min-w-[160px] justify-between"
      >
        <span className="flex items-center gap-2">
          <span>{getLanguage(value).flag}</span>
          <span>{getLanguage(value).name}</span>
        </span>
        <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-white dark:bg-gray-blue-800 rounded-xl shadow-xl border border-gray-blue-200 dark:border-gray-blue-700 overflow-hidden max-h-64 overflow-y-auto">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleSelect(lang.code)}
              className={`w-full px-4 py-3 text-left hover:bg-gray-blue-100 dark:hover:bg-gray-blue-700 transition-colors flex items-center gap-2 ${
                value === lang.code ? 'bg-smoke-purple-50 dark:bg-smoke-purple-900/20' : ''
              }`}
            >
              <span>{lang.flag}</span>
              <span className="text-gray-blue-900 dark:text-gray-blue-50">{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}