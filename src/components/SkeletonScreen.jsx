export default function SkeletonScreen({ message = '加载中...', progress }) {
  return (
    <div className="card">
      <div className="flex flex-col items-center gap-3 sm:gap-4 py-4 sm:py-8">
        <div className="relative w-16 h-16 sm:w-20 sm:h-20">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-smoke-purple-200 to-gray-blue-200 animate-pulse"></div>
          <div className="absolute inset-2 rounded-full bg-gradient-to-br from-smoke-purple-400 to-gray-blue-400 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <div className="absolute inset-4 rounded-full bg-gradient-to-br from-smoke-purple-500 to-gray-blue-500 flex items-center justify-center">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        </div>

        <div className="text-center">
          <p className="font-medium text-sm sm:text-base text-gray-blue-900 dark:text-gray-blue-50">{message}</p>
          {progress !== undefined && (
            <p className="text-xs sm:text-sm text-gray-blue-500 mt-1">{progress}%</p>
          )}
        </div>

        {progress !== undefined && (
          <div className="w-48 sm:w-64 sm:w-80 px-4 sm:px-0">
            <div className="w-full bg-gray-blue-200 dark:bg-gray-blue-700 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-smoke-purple-500 to-smoke-purple-600 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 w-full mt-2 sm:mt-4">
          <div className="bg-white dark:bg-gray-blue-800 rounded-2xl border border-gray-blue-200 dark:border-gray-blue-700 overflow-hidden">
            <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-gray-blue-200 dark:border-gray-blue-700 bg-gray-blue-50 dark:bg-gray-blue-700/50">
              <div className="h-4 sm:h-5 w-24 sm:w-32 bg-gray-blue-200 dark:bg-gray-blue-600 rounded animate-pulse"></div>
            </div>
            <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
              <div className="w-full h-40 sm:h-64 bg-gray-blue-100 dark:bg-gray-blue-700 rounded-lg animate-pulse"></div>
              <div className="space-y-2">
                <div className="h-3 sm:h-4 bg-gray-blue-200 dark:bg-gray-blue-600 rounded animate-pulse w-full"></div>
                <div className="h-3 sm:h-4 bg-gray-blue-200 dark:bg-gray-blue-600 rounded animate-pulse w-11/12"></div>
                <div className="h-3 sm:h-4 bg-gray-blue-200 dark:bg-gray-blue-600 rounded animate-pulse w-9/12"></div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-blue-800 rounded-2xl border border-smoke-purple-200 dark:border-smoke-purple-700 overflow-hidden">
            <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-smoke-purple-200 dark:border-smoke-purple-700 bg-smoke-purple-50 dark:bg-smoke-purple-900/20">
              <div className="h-4 sm:h-5 w-24 sm:w-32 bg-smoke-purple-200 dark:bg-smoke-purple-700 rounded animate-pulse"></div>
            </div>
            <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
              <div className="h-3 sm:h-4 bg-smoke-purple-100 dark:bg-smoke-purple-900/30 rounded animate-pulse w-full"></div>
              <div className="h-3 sm:h-4 bg-smoke-purple-100 dark:bg-smoke-purple-900/30 rounded animate-pulse w-11/12"></div>
              <div className="h-3 sm:h-4 bg-smoke-purple-100 dark:bg-smoke-purple-900/30 rounded animate-pulse w-9/12"></div>
              <div className="h-3 sm:h-4 bg-smoke-purple-100 dark:bg-smoke-purple-900/30 rounded animate-pulse w-10/12"></div>
              <div className="h-3 sm:h-4 bg-smoke-purple-100 dark:bg-smoke-purple-900/30 rounded animate-pulse w-8/12"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}