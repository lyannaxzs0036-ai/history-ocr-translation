import { useState } from 'react'

const MOCK_LIBRARY = [
  {
    id: 1,
    title: '古代汉语文献选读',
    author: '张三',
    date: '2024-01-15',
    language: 'la',
    pages: 45,
    status: 'completed',
  },
  {
    id: 2,
    title: '中世纪欧洲手稿集',
    author: '李四',
    date: '2024-01-18',
    language: 'de',
    pages: 128,
    status: 'completed',
  },
  {
    id: 3,
    title: '日本古文书读本',
    author: '佐藤',
    date: '2024-01-20',
    language: 'ja',
    pages: 67,
    status: 'in_progress',
  },
]

export default function PersonalLibrary() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const filteredItems = MOCK_LIBRARY.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.author.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="搜索文献标题或作者..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-12"
            />
          </div>
        </div>
        
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field md:w-48"
        >
          <option value="all">全部状态</option>
          <option value="completed">已完成</option>
          <option value="in_progress">处理中</option>
        </select>
      </div>

      {filteredItems.length === 0 ? (
        <div className="card text-center py-12">
          <svg className="w-16 h-16 mx-auto text-gray-blue-300 dark:text-gray-blue-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <p className="text-gray-blue-500 dark:text-gray-blue-400">暂无文献记录</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredItems.map((item) => (
            <div key={item.id} className="card hover:shadow-xl transition-shadow cursor-pointer">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-gray-blue-900 dark:text-gray-blue-50">
                      {item.title}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.status === 'completed'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                        : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                    }`}>
                      {item.status === 'completed' ? '已完成' : '处理中'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-blue-600 dark:text-gray-blue-300 mb-1">
                    作者: {item.author}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-blue-500 dark:text-gray-blue-400">
                    <span>📅 {item.date}</span>
                    <span>📄 {item.pages} 页</span>
                    <span>🌐 {item.language.toUpperCase()}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button className="p-2 rounded-lg hover:bg-smoke-purple-100 dark:hover:bg-smoke-purple-900/20 text-smoke-purple-600 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                  <button className="p-2 rounded-lg hover:bg-gray-blue-100 dark:hover:bg-gray-blue-700 text-gray-blue-600 dark:text-gray-blue-300 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}