export default function ProgressDisplay({ progress, status, currentStep }) {
  const steps = [
    { id: 1, name: '上传文件', icon: '📤' },
    { id: 2, name: '图片识别', icon: '🔍' },
    { id: 3, name: '翻译处理', icon: '🌐' },
    { id: 4, name: '完成', icon: '✅' },
  ]

  return (
    <div className="card">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-blue-700 dark:text-gray-blue-200">
            {status}
          </span>
          <span className="text-sm text-smoke-purple-600 font-medium">
            {progress}%
          </span>
        </div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`flex flex-col items-center p-3 rounded-xl transition-all ${
              currentStep >= step.id
                ? 'bg-smoke-purple-50 dark:bg-smoke-purple-900/20'
                : 'bg-gray-blue-100 dark:bg-gray-blue-700/50'
            }`}
          >
            <span className="text-2xl mb-1">{step.icon}</span>
            <span
              className={`text-xs font-medium ${
                currentStep >= step.id
                  ? 'text-smoke-purple-600 dark:text-smoke-purple-400'
                  : 'text-gray-blue-500 dark:text-gray-blue-400'
              }`}
            >
              {step.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProcessingStatus({ message, submessage }) {
  return (
    <div className="card text-center py-8">
      <div className="relative w-20 h-20 mx-auto mb-4">
        <div className="absolute inset-0 rounded-full border-4 border-smoke-purple-200 dark:border-smoke-purple-700"></div>
        <div className="absolute inset-0 rounded-full border-4 border-smoke-purple-500 border-t-transparent animate-spin"></div>
      </div>
      <p className="text-lg font-medium text-gray-blue-900 dark:text-gray-blue-50">
        {message}
      </p>
      {submessage && (
        <p className="text-sm text-gray-blue-500 dark:text-gray-blue-400 mt-1">
          {submessage}
        </p>
      )}
    </div>
  )
}