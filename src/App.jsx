import { useState, useEffect, useRef } from 'react'
import ThemeToggle from './components/ThemeToggle'
import LanguageSelector from './components/LanguageSelector'
import APIConfig from './components/APIConfig'
import SkeletonScreen from './components/SkeletonScreen'

const LANGUAGES = [
  { code: 'la', name: '拉丁文', flag: '🇱🇹' },
  { code: 'en', name: '英文', flag: '🇬🇧' },
  { code: 'fr', name: '法文', flag: '🇫🇷' },
  { code: 'de', name: '德文', flag: '🇩🇪' },
  { code: 'es', name: '西班牙文', flag: '🇪🇸' },
  { code: 'ja', name: '日文', flag: '🇯🇵' },
  { code: 'ru', name: '俄文', flag: '🇷🇺' },
  { code: 'ko', name: '韩文', flag: '🇰🇷' },
  { code: 'el', name: '希腊文', flag: '🇬🇷' },
  { code: 'ar', name: '阿拉伯文', flag: '🇸🇦' },
]

const MODEL_ENDPOINTS = {
  deepseek: { endpoint: 'https://api.deepseek.com/v1/chat/completions', visionModel: 'deepseek-chat', supportsVision: false },
  doubao: { endpoint: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions', visionModel: 'doubao-vision-pro', supportsVision: true },
  openai: { endpoint: 'https://api.openai.com/v1/chat/completions', visionModel: 'gpt-4o', supportsVision: true },
  anthropic: { endpoint: 'https://api.anthropic.com/v1/messages', visionModel: 'claude-3-5-sonnet-latest', supportsVision: true },
  google: { endpoint: 'https://generativelanguage.googleapis.com/v1beta/models', visionModel: 'gemini-1.5-flash', supportsVision: true },
  zhipu: { endpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions', visionModel: 'glm-4v-plus', supportsVision: true },
  minimax: { endpoint: 'https://api.minimax.chat/v1/text/chatcompletion_v2', visionModel: 'MiniMax-Text-01', supportsVision: false },
  moonshot: { endpoint: 'https://api.moonshot.cn/v1/chat/completions', visionModel: 'moonshot-v1-8k', supportsVision: false },
  qwen: { endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', visionModel: 'qwen-vl-plus', supportsVision: true },
  step: { endpoint: 'https://api.stepfun.com/v1/chat/completions', visionModel: 'step-1v-8k', supportsVision: true }
}

const LANG_MAP = {
  "zh": "中文", "en": "英文", "fr": "法文", "de": "德文", "es": "西班牙文", "ja": "日文", "ru": "俄文",
  "ko": "韩文", "la": "拉丁文", "el": "希腊文", "ar": "阿拉伯文", "auto": "自动检测"
}

class PDFParser {
  constructor() {
    this.pdfjs = null
    this.initialized = false
    this.scriptLoaded = false
  }

  async loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = src
      script.onload = resolve
      script.onerror = reject
      document.head.appendChild(script)
    })
  }

  async init() {
    if (this.initialized && this.pdfjs) return this.pdfjs

    try {
      const PDFJS_VERSION = '3.11.174'
      
      if (!this.scriptLoaded) {
        await this.loadScript(`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`)
        this.scriptLoaded = true
      }

      window.pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`
      this.pdfjs = window.pdfjsLib
      this.initialized = true
      return this.pdfjs
    } catch (e) {
      console.error('PDF.js 加载失败:', e)
      throw new Error('PDF.js 库加载失败，请刷新页面重试')
    }
  }

  async parse(file, onProgress) {
    await this.init()
    const pdfjs = this.pdfjs

    onProgress?.('正在读取 PDF 文件...')

    const arrayBuffer = await file.arrayBuffer()

    onProgress?.('正在解析 PDF 结构...')

    let pdf
    try {
      pdf = await pdfjs.getDocument({
        data: new Uint8Array(arrayBuffer)
      }).promise
    } catch (error) {
      console.error('PDF 解析错误:', error)
      if (error.name === 'InvalidPDFException' || error.message.includes('invalid')) {
        throw new Error('PDF 文件格式无效或已损坏')
      } else if (error.message.includes('password')) {
        throw new Error('PDF 文件受密码保护')
      }
      throw new Error(`PDF 解析失败: ${error.message}`)
    }

    const numPages = pdf.numPages

    if (numPages === 0) {
      throw new Error('PDF 文件为空，没有页面')
    }

    onProgress?.(`PDF 加载成功，共 ${numPages} 页，开始渲染...`)

    const images = []

    for (let i = 1; i <= numPages; i++) {
      onProgress?.(`正在渲染第 ${i} / ${numPages} 页...`)

      try {
        const page = await pdf.getPage(i)

        const scale = 2.0
        const viewport = page.getViewport({ scale })

        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')

        canvas.width = viewport.width
        canvas.height = viewport.height

        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise

        const imgDataUrl = canvas.toDataURL('image/jpeg', 0.92)

        images.push({
          page: i,
          image: imgDataUrl,
          imageBase64: imgDataUrl.split(',')[1]
        })

        page.cleanup()
      } catch (renderError) {
        console.error(`第 ${i} 页渲染失败:`, renderError)
        throw new Error(`第 ${i} 页渲染失败: ${renderError.message}`)
      }
    }

    pdf.cleanup()

    return images
  }
}

const pdfParser = new PDFParser()

async function callVisionAPI(provider, apiKey, modelId, imageBase64, sourceLang, targetLang) {
  const config = MODEL_ENDPOINTS[provider]
  const srcName = LANG_MAP[sourceLang] || sourceLang
  const tgtName = LANG_MAP[targetLang] || targetLang

  const prompt = `你是一位专业的历史文献翻译专家。请仔细识别这张历史文献图片中的文字内容，并将${srcName}翻译成准确的${tgtName}现代汉语。请严格按以下JSON格式返回，不要添加任何其他内容：
{
    "original_text": "识别出的原文（保持原有格式）",
    "translated_text": "翻译后的现代汉语"
}`

  if (provider === 'anthropic') {
    return callAnthropic(apiKey, modelId, imageBase64, prompt)
  } else if (provider === 'google') {
    return callGoogle(apiKey, modelId, imageBase64, prompt)
  } else {
    return callOpenAICompatible(config.endpoint, apiKey, modelId || config.visionModel, imageBase64, prompt, provider, config.supportsVision)
  }
}

async function callOpenAICompatible(endpoint, apiKey, model, imageBase64, prompt, provider, supportsVision) {
  const content = [{ type: 'text', text: prompt }]
  
  if (supportsVision && imageBase64) {
    content.push({ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } })
  } else if (!supportsVision) {
    console.warn(`模型 ${model} 不支持视觉功能，将跳过图像输入`)
  }

  const body = {
    model: model,
    messages: [{
      role: 'user',
      content: content
    }],
    max_tokens: 4000
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const errData = await response.text()
    let errMsg = `API错误 (${response.status})`
    try {
      const errJson = JSON.parse(errData)
      errMsg = errJson.error?.message || errJson.error?.code || errMsg
    } catch {}
    throw new Error(errMsg)
  }

  const data = await response.json()
  return parseJsonResponse(data.choices?.[0]?.message?.content || '')
}

async function callAnthropic(apiKey, model, imageBase64, prompt) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: model,
      max_tokens: 4000,
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } }
        ]
      }]
    })
  })

  if (!response.ok) {
    const errData = await response.text()
    let errMsg = `API错误 (${response.status})`
    try {
      const errJson = JSON.parse(errData)
      errMsg = errJson.error?.message || errMsg
    } catch {}
    throw new Error(errMsg)
  }

  const data = await response.json()
  return parseJsonResponse(data.content?.[0]?.text || '')
}

async function callGoogle(apiKey, model, imageBase64, prompt) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } }
        ]
      }],
      generationConfig: { maxOutputTokens: 4000 }
    })
  })

  if (!response.ok) {
    const errData = await response.text()
    let errMsg = `API错误 (${response.status})`
    try {
      const errJson = JSON.parse(errData)
      errMsg = errJson.error?.message || errMsg
    } catch {}
    throw new Error(errMsg)
  }

  const data = await response.json()
  return parseJsonResponse(data.candidates?.[0]?.content?.parts?.[0]?.text || '')
}

function parseJsonResponse(content) {
  try {
    let text = content.trim()
    if (text.includes('```json')) {
      text = text.split('```json')[1].split('```')[0]
    } else if (text.includes('```')) {
      const match = text.match(/```[\w]*\n?([\s\S]*?)```/)
      if (match) text = match[1]
    }
    text = text.trim()
    const data = JSON.parse(text)
    return {
      original: data.original_text || '【原文】',
      translated: data.translated_text || '【翻译】'
    }
  } catch (e) {
    const cleaned = content.replace(/^[^{]*/, '').replace(/[^}]*$/, '')
    try {
      const data = JSON.parse(cleaned)
      return {
        original: data.original_text || content.substring(0, 200),
        translated: data.translated_text || content.substring(200, 500)
      }
    } catch {
      return {
        original: '【原文识别】',
        translated: content.substring(0, 1000) || '【无内容】'
      }
    }
  }
}

function App() {
  const [currentView, setCurrentView] = useState('home')
  const [sourceLang, setSourceLang] = useState('la')
  const [targetLang, setTargetLang] = useState('zh')
  const [selectedFile, setSelectedFile] = useState(null)
  const [pdfImages, setPdfImages] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [isParsingPdf, setIsParsingPdf] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')
  const [results, setResults] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const [apiConfig, setApiConfig] = useState(() => {
    const saved = localStorage.getItem('apiConfig')
    return saved ? JSON.parse(saved) : {
      provider: 'doubao',
      apiKey: '',
      apiBase: '',
      modelId: 'doubao-vision-pro',
      modelName: 'Doubao Vision Pro',
      isFree: true
    }
  })

  useEffect(() => {
    localStorage.setItem('apiConfig', JSON.stringify(apiConfig))
  }, [apiConfig])

  const handleFileSelect = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setSelectedFile(file)
    setError(null)
    setResults([])
    setPdfImages([])
    setCurrentPage(1)
    setProgress(0)

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('请选择 PDF 文件！')
      return
    }

    if (file.size > 100 * 1024 * 1024) {
      setError('PDF 文件太大，请选择小于 100MB 的文件')
      return
    }

    if (file.size === 0) {
      setError('PDF 文件为空')
      return
    }

    setIsParsingPdf(true)
    setStatusMessage('正在初始化 PDF 解析器...')
    setProgress(5)

    try {
      const images = await pdfParser.parse(file, (msg) => {
        setStatusMessage(msg)
      })

      setPdfImages(images)
      setStatusMessage(`PDF 解析完成，共 ${images.length} 页`)
      setProgress(100)
    } catch (err) {
      console.error('PDF 解析失败详细错误:', err)
      setError(err.message || 'PDF 解析失败')
    } finally {
      setIsParsingPdf(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) {
      const fakeEvent = { target: { files: [file] } }
      handleFileSelect(fakeEvent)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleStartTranslate = async () => {
    if (pdfImages.length === 0) {
      setError('请先上传 PDF 文件！')
      return
    }

    const modelConfig = MODEL_ENDPOINTS[apiConfig.provider]
    if (!modelConfig?.supportsVision) {
      setError(`当前选择的模型 "${apiConfig.modelName}" 不支持视觉识别功能，请选择支持视觉的模型（如 Doubao、GPT-4o、Claude 3、Gemini 等）！`)
      setCurrentView('config')
      return
    }

    if (!apiConfig.apiKey) {
      setError('请先配置 API 密钥！')
      setCurrentView('config')
      return
    }

    setIsProcessing(true)
    setProgress(0)
    setError(null)
    setResults([])
    setCurrentPage(1)
    setStatusMessage('开始翻译...')

    const newResults = []

    try {
      for (let i = 0; i < pdfImages.length; i++) {
        const img = pdfImages[i]
        setStatusMessage(`正在翻译第 ${i + 1} / ${pdfImages.length} 页...`)
        setProgress(Math.round((i / pdfImages.length) * 100))

        try {
          const result = await callVisionAPI(
            apiConfig.provider,
            apiConfig.apiKey,
            apiConfig.modelId,
            img.imageBase64,
            sourceLang,
            targetLang
          )

          newResults.push({
            page: img.page,
            image: img.image,
            original: result.original,
            translated: result.translated
          })
        } catch (pageErr) {
          console.error(`第 ${i + 1} 页翻译失败:`, pageErr)
          newResults.push({
            page: img.page,
            image: img.image,
            original: '【识别失败】',
            translated: `【翻译失败: ${pageErr.message}】`
          })
        }

        setResults([...newResults])
      }

      setProgress(100)
      setStatusMessage('翻译完成！')
    } catch (err) {
      console.error('翻译失败:', err)
      setError(`翻译失败: ${err.message}`)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReset = () => {
    setSelectedFile(null)
    setPdfImages([])
    setResults([])
    setCurrentPage(1)
    setProgress(0)
    setStatusMessage('')
    setError(null)
  }

  const renderHome = () => (
    <div className="max-w-4xl mx-auto">
      <div className="card mb-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-blue-900 dark:text-gray-blue-50 mb-2">
            📜 史料 PDF 翻译
          </h2>
          <p className="text-gray-blue-500 dark:text-gray-blue-400">
            上传历史文献 PDF，AI 智能识别并翻译
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <LanguageSelector label="源语言" value={sourceLang} onChange={setSourceLang} />
          <LanguageSelector label="目标语言" value={targetLang} onChange={setTargetLang} />
        </div>

        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => !isParsingPdf && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-4 sm:p-8 text-center cursor-pointer transition-colors bg-gray-blue-50 dark:bg-gray-blue-800/50 ${
            isParsingPdf
              ? 'border-gray-blue-300 cursor-wait'
              : 'border-gray-blue-300 dark:border-gray-blue-600 hover:border-smoke-purple-400 dark:hover:border-smoke-purple-500'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isParsingPdf}
          />

          {isParsingPdf ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-smoke-purple-500 to-smoke-purple-600 flex items-center justify-center animate-pulse">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <div className="text-center">
                <p className="font-medium text-sm sm:text-base text-gray-blue-900 dark:text-gray-blue-50">正在解析 PDF...</p>
                <p className="text-xs sm:text-sm text-gray-blue-500 mt-1">{statusMessage}</p>
              </div>
            </div>
          ) : selectedFile ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-smoke-purple-500 to-smoke-purple-600 flex items-center justify-center">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-center">
                <p className="font-medium text-sm sm:text-base text-gray-blue-900 dark:text-gray-blue-50 truncate max-w-full px-2">{selectedFile.name}</p>
                <p className="text-xs sm:text-sm text-gray-blue-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                {pdfImages.length > 0 && (
                  <p className="text-xs sm:text-sm text-green-600 mt-1">✓ 已解析 {pdfImages.length} 页</p>
                )}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                className="text-xs sm:text-sm text-red-500 hover:text-red-600"
              >
                移除文件
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-gray-blue-400 to-gray-blue-500 flex items-center justify-center">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-sm sm:text-base text-gray-blue-900 dark:text-gray-blue-50">
                  拖拽 PDF 到此处，或点击选择
                </p>
                <p className="text-xs sm:text-sm text-gray-blue-500 mt-1">支持 PDF 文档（小于 100MB）</p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {statusMessage && !error && (
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl">
            <p className="text-blue-600 dark:text-blue-400 text-sm">{statusMessage}</p>
          </div>
        )}

        {isProcessing && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-blue-600 dark:text-gray-blue-400">{statusMessage}</span>
              <span className="text-sm font-medium text-gray-blue-900 dark:text-gray-blue-50">{progress}%</span>
            </div>
            <div className="w-full bg-gray-blue-200 dark:bg-gray-blue-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-smoke-purple-500 to-smoke-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="flex gap-2 sm:gap-3 mt-6">
          <button
            onClick={handleStartTranslate}
            disabled={pdfImages.length === 0 || isProcessing || isParsingPdf}
            className="btn-primary flex-1 flex items-center justify-center gap-2 py-3 sm:py-4 text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <svg className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                翻译中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
                开始翻译
              </>
            )}
          </button>
        </div>
      </div>

      {isProcessing && <SkeletonScreen message={statusMessage} progress={progress} />}

        {results.length > 0 && !isProcessing && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-blue-900 dark:text-gray-blue-50">翻译结果</h3>
              <p className="text-sm text-gray-blue-500 dark:text-gray-blue-400">共 {results.length} 页</p>
            </div>
            <button onClick={handleReset} className="btn-secondary text-sm">上传新文件</button>
          </div>

          {results.length > 1 && (
            <div className="flex items-center gap-2 mb-4 p-3 bg-gray-blue-50 dark:bg-gray-blue-800 rounded-xl">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-gray-blue-200 dark:hover:bg-gray-blue-700 disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <div className="flex gap-1 flex-1 justify-center overflow-x-auto">
                {results.map((_, idx) => (
                  <button
                    key={idx + 1}
                    onClick={() => setCurrentPage(idx + 1)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium flex-shrink-0 ${
                      currentPage === idx + 1
                        ? 'bg-smoke-purple-500 text-white'
                        : 'hover:bg-gray-blue-200 dark:hover:bg-gray-blue-700 text-gray-blue-700 dark:text-gray-blue-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(p => Math.min(results.length, p + 1))}
                disabled={currentPage === results.length}
                className="p-2 rounded-lg hover:bg-gray-blue-200 dark:hover:bg-gray-blue-700 disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <div className="bg-white dark:bg-gray-blue-800 rounded-2xl border border-gray-blue-200 dark:border-gray-blue-700 overflow-hidden">
              <div className="px-3 lg:px-4 py-2 lg:py-3 border-b border-gray-blue-200 dark:border-gray-blue-700 bg-gray-blue-50 dark:bg-gray-blue-700/50">
                <h4 className="font-medium text-sm lg:text-base text-gray-blue-900 dark:text-gray-blue-50">
                  📄 原文 - 第 {currentPage} / {results.length} 页
                </h4>
              </div>
              <div className="p-3 lg:p-4 max-h-[400px] lg:max-h-[500px] overflow-auto">
                {results[currentPage - 1]?.image && (
                  <img
                    src={results[currentPage - 1].image}
                    alt={`第 ${currentPage} 页`}
                    className="w-full rounded-lg shadow-md mb-4"
                  />
                )}
                {results[currentPage - 1]?.original && (
                  <div className="mt-4 p-3 bg-gray-blue-50 dark:bg-gray-blue-700/50 rounded-lg text-sm text-gray-blue-800 dark:text-gray-blue-200 whitespace-pre-wrap font-mono">
                    {results[currentPage - 1].original}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-blue-800 rounded-2xl border border-smoke-purple-200 dark:border-smoke-purple-700 overflow-hidden">
              <div className="px-3 lg:px-4 py-2 lg:py-3 border-b border-smoke-purple-200 dark:border-smoke-purple-700 bg-smoke-purple-50 dark:bg-smoke-purple-900/20">
                <h4 className="font-medium text-sm lg:text-base text-smoke-purple-700 dark:text-smoke-purple-300">
                  🌏 翻译 - 第 {currentPage} / {results.length} 页
                </h4>
              </div>
              <div className="p-3 lg:p-4 max-h-[400px] lg:max-h-[500px] overflow-auto">
                {results[currentPage - 1]?.translated ? (
                  <div className="p-4 bg-smoke-purple-50 dark:bg-smoke-purple-900/20 rounded-xl text-gray-blue-800 dark:text-gray-blue-200 leading-relaxed whitespace-pre-wrap">
                    {results[currentPage - 1].translated}
                  </div>
                ) : (
                  <p className="text-gray-blue-400 text-center">暂无翻译</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-blue-50 to-smoke-purple-50 dark:from-gray-blue-900 dark:to-smoke-purple-900">
      <header className="bg-white/80 dark:bg-gray-blue-800/80 backdrop-blur-md border-b border-gray-blue-200 dark:border-gray-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-blue-500 to-smoke-purple-500 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-blue-900 dark:text-gray-blue-50">史料 PDF 翻译</h1>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setCurrentView('home')}
                className={`px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  currentView === 'home'
                    ? 'bg-smoke-purple-500 text-white'
                    : 'text-gray-blue-600 dark:text-gray-blue-300 hover:bg-gray-blue-100 dark:hover:bg-gray-blue-700'
                }`}
              >
                翻译
              </button>
              <button
                onClick={() => setCurrentView('config')}
                className={`px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  currentView === 'config'
                    ? 'bg-smoke-purple-500 text-white'
                    : 'text-gray-blue-600 dark:text-gray-blue-300 hover:bg-gray-blue-100 dark:hover:bg-gray-blue-700'
                }`}
              >
                设置
              </button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'home' && renderHome()}
        {currentView === 'config' && (
          <APIConfig config={apiConfig} onConfigChange={setApiConfig} />
        )}
      </main>
    </div>
  )
}

export default App