import { useState, useRef } from 'react'

export default function FileUpload({ onFileSelect, accept = '.pdf,.jpg,.jpeg,.png,.gif,.bmp,.webp' }) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      onFileSelect(files)
    }
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    if (files.length > 0) {
      onFileSelect(files)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`upload-zone ${isDragOver ? 'dragover' : ''}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-smoke-purple-500 to-smoke-purple-600 flex items-center justify-center">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          {isDragOver && (
            <div className="absolute inset-0 rounded-2xl border-4 border-smoke-purple-500 animate-pulse-ring" />
          )}
        </div>
        
        <div>
          <p className="text-lg font-medium text-gray-blue-900 dark:text-gray-blue-50">
            拖拽文件到此处，或点击选择
          </p>
          <p className="text-sm text-gray-blue-500 dark:text-gray-blue-400 mt-1">
            支持 PDF、JPG、PNG 等格式
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-gray-blue-400 dark:text-gray-blue-500">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
            </svg>
            PDF 文档
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
            图片文件
          </span>
        </div>
      </div>
    </div>
  )
}

export function FilePreview({ file, onRemove }) {
  const [imagePreview, setImagePreview] = useState(null)

  const isImage = file.type.startsWith('image/')
  const isPDF = file.type === 'application/pdf'

  if (isImage) {
    const reader = new FileReader()
    reader.onload = (e) => setImagePreview(e.target.result)
    reader.readAsDataURL(file)
  }

  return (
    <div className="card flex items-start gap-4">
      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-blue-100 dark:bg-gray-blue-700">
        {imagePreview ? (
          <img src={imagePreview} alt={file.name} className="w-full h-full object-cover" />
        ) : isPDF ? (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
            </svg>
          </div>
        ) : null}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-blue-900 dark:text-gray-blue-50 truncate">
          {file.name}
        </p>
        <p className="text-sm text-gray-blue-500 dark:text-gray-blue-400 mt-0.5">
          {(file.size / 1024 / 1024).toFixed(2)} MB
        </p>
      </div>

      <button
        onClick={onRemove}
        className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}