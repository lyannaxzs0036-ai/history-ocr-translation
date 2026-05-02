import { useState, useEffect } from 'react'

const MODEL_PROVIDERS = {
  openai: {
    name: 'OpenAI',
    icon: '🤖',
    color: 'from-emerald-500 to-green-600',
    baseUrl: 'https://api.openai.com/v1',
    requiresApiKey: true,
    description: '需要 OpenAI API Key（付费）',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', description: '最新旗舰多模态模型', version: 'latest', isFree: false },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: '轻量级高性能模型', version: 'latest', isFree: false },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', description: '快速准确的GPT-4', version: 'previous', isFree: false },
      { id: 'gpt-4', name: 'GPT-4', description: '强大的GPT-4基础模型', version: 'previous', isFree: false },
      { id: 'o1', name: 'o1', description: '最新推理模型', version: 'latest', isFree: false },
      { id: 'o1-mini', name: 'o1 Mini', description: '轻量级推理模型', version: 'latest', isFree: false },
      { id: 'o3-mini', name: 'o3 Mini', description: '优化的推理模型', version: 'latest', isFree: false },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: '快速轻量的经济选择', version: 'legacy', isFree: false },
    ]
  },
  anthropic: {
    name: 'Anthropic Claude',
    icon: '🧠',
    color: 'from-blue-500 to-cyan-600',
    baseUrl: 'https://api.anthropic.com/v1',
    requiresApiKey: true,
    description: '需要 Anthropic API Key（付费）',
    models: [
      { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', description: '最新旗舰Claude', version: 'latest', isFree: false },
      { id: 'claude-opus-4-20250514', name: 'Claude Opus 4', description: '最强推理能力', version: 'latest', isFree: false },
      { id: 'claude-3-5-sonnet-latest', name: 'Claude 3.5 Sonnet', description: '优秀性价比', version: 'previous', isFree: false },
      { id: 'claude-3-5-haiku-latest', name: 'Claude 3.5 Haiku', description: '极速轻量', version: 'previous', isFree: false },
      { id: 'claude-3-opus', name: 'Claude 3 Opus', description: '强大的复杂推理', version: 'previous', isFree: false },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet', description: '平衡性能与速度', version: 'previous', isFree: false },
      { id: 'claude-3-haiku', name: 'Claude 3 Haiku', description: '快速响应', version: 'previous', isFree: false },
    ]
  },
  google: {
    name: 'Google Gemini',
    icon: '✨',
    color: 'from-blue-600 to-purple-600',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    requiresApiKey: true,
    description: '需要 Google AI API Key（付费）',
    models: [
      { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash', description: '最新实验性模型', version: 'latest', isFree: true },
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: '最新稳定版', version: 'latest', isFree: true },
      { id: 'gemini-2.0-flash-thinking', name: 'Gemini 2.0 Flash Thinking', description: '深度思考模型', version: 'latest', isFree: true },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: '超长上下文', version: 'previous', isFree: true },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', description: '快速响应', version: 'previous', isFree: true },
      { id: 'gemini-1.5-flash-8b', name: 'Gemini 1.5 Flash 8B', description: '极轻量版本', version: 'previous', isFree: true },
      { id: 'gemini-exp-1206', name: 'Gemini Exp 1206', description: '实验性版本', version: 'experimental', isFree: true },
    ]
  },
  moonshot: {
    name: 'Moonshot Kimi',
    icon: '🌙',
    color: 'from-purple-500 to-pink-600',
    baseUrl: 'https://api.moonshot.cn/v1',
    requiresApiKey: true,
    description: '需要 Moonshot API Key（付费）',
    models: [
      { id: 'moonshot-v1-128k', name: 'Kimi 128K', description: '超长上下文128K', version: 'latest', isFree: false },
      { id: 'moonshot-v1-32k', name: 'Kimi 32K', description: '标准32K上下文', version: 'latest', isFree: false },
      { id: 'moonshot-v1-8k', name: 'Kimi 8K', description: '快速响应8K', version: 'latest', isFree: false },
      { id: 'kimi-k2', name: 'Kimi K2', description: '最新一代Kimi', version: 'latest', isFree: false },
      { id: 'moonshot-v1-4k', name: 'Kimi 4K', description: '轻量快速', version: 'previous', isFree: false },
    ]
  },
  qwen: {
    name: 'Alibaba Qwen',
    icon: '🐉',
    color: 'from-orange-500 to-red-600',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    requiresApiKey: true,
    description: '需要阿里云百炼 API Key（付费）',
    models: [
      { id: 'qwen-plus', name: 'Qwen Plus', description: '最新旗舰模型', version: 'latest', isFree: false },
      { id: 'qwen-max', name: 'Qwen Max', description: '最强推理能力', version: 'latest', isFree: false },
      { id: 'qwen-turbo', name: 'Qwen Turbo', description: '极速响应', version: 'latest', isFree: false },
      { id: 'qwen-max-longcontext', name: 'Qwen Max 长文本', description: '超长上下文', version: 'latest', isFree: false },
      { id: 'qwen-vl-plus', name: 'Qwen VL Plus', description: '视觉理解增强', version: 'previous', isFree: false },
      { id: 'qwen2-72b-instruct', name: 'Qwen2 72B', description: '开源最强', version: 'previous', isFree: true },
      { id: 'qwen2.5-72b-instruct', name: 'Qwen2.5 72B', description: '最新开源旗舰', version: 'latest', isFree: true },
      { id: 'qwen2.5-coder-32b-instruct', name: 'Qwen2.5 Coder 32B', description: '代码专用', version: 'latest', isFree: true },
    ]
  },
  deepseek: {
    name: 'DeepSeek',
    icon: '🔮',
    color: 'from-indigo-500 to-purple-600',
    baseUrl: 'https://api.deepseek.com/v1',
    requiresApiKey: false,
    description: '提供免费额度，新用户有优惠',
    models: [
      { id: 'deepseek-chat', name: 'DeepSeek V3', description: '最新旗舰模型', version: 'latest', isFree: true, freeQuota: '约 500 万 tokens/月' },
      { id: 'deepseek-coder', name: 'DeepSeek Coder', description: '代码专用模型', version: 'latest', isFree: true, freeQuota: '约 500 万 tokens/月' },
      { id: 'deepseek-math', name: 'DeepSeek Math', description: '数学专用模型', version: 'latest', isFree: true, freeQuota: '约 500 万 tokens/月' },
      { id: 'deepseek-prover', name: 'DeepSeek Prover', description: '证明推理模型', version: 'experimental', isFree: true },
      { id: 'deepseek-vl', name: 'DeepSeek VL', description: '视觉理解', version: 'previous', isFree: true },
    ]
  },
  doubao: {
    name: 'ByteDance Doubao',
    icon: '🎯',
    color: 'from-pink-500 to-rose-600',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    requiresApiKey: false,
    description: '火山引擎提供免费额度',
    models: [
      { id: 'doubao-pro-32k', name: 'Doubao Pro 32K', description: '最新旗舰模型', version: 'latest', isFree: true, freeQuota: '每模型 50 万 tokens/月' },
      { id: 'doubao-lite-32k', name: 'Doubao Lite 32K', description: '轻量级模型', version: 'latest', isFree: true, freeQuota: '每模型 50 万 tokens/月' },
      { id: 'doubao-pro-4k', name: 'Doubao Pro 4K', description: '快速响应', version: 'latest', isFree: true, freeQuota: '每模型 50 万 tokens/月' },
      { id: 'doubao-lite-4k', name: 'Doubao Lite 4K', description: '极速轻量', version: 'latest', isFree: true, freeQuota: '每模型 50 万 tokens/月' },
      { id: 'doubao-vision-pro', name: 'Doubao Vision Pro', description: '视觉理解', version: 'latest', isFree: true, freeQuota: '每模型 50 万 tokens/月' },
    ]
  },
  zhipu: {
    name: 'Zhipu AI (智谱)',
    icon: '🧬',
    color: 'from-teal-500 to-green-600',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    requiresApiKey: false,
    description: '新用户有免费额度',
    models: [
      { id: 'glm-4-plus', name: 'GLM-4 Plus', description: '最新旗舰模型', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'glm-4', name: 'GLM-4', description: '标准旗舰模型', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'glm-4-flash', name: 'GLM-4 Flash', description: '快速响应', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'glm-4v-plus', name: 'GLM-4V Plus', description: '视觉理解', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'glm-3-turbo', name: 'GLM-3 Turbo', description: '轻量选择', version: 'previous', isFree: true, freeQuota: '100 万 tokens/月' },
    ]
  },
  minimax: {
    name: 'MiniMax',
    icon: '🎪',
    color: 'from-yellow-500 to-orange-600',
    baseUrl: 'https://api.minimax.chat/v1',
    requiresApiKey: false,
    description: '新用户有免费额度',
    models: [
      { id: 'MiniMax-Text-01', name: 'MiniMax Text 01', description: '最新旗舰模型', version: 'latest', isFree: true, freeQuota: 'API 赠送额度' },
      { id: 'abab6-chat', name: 'ABAB 6 Chat', description: '对话专用', version: 'previous', isFree: true },
      { id: 'abab5.5-chat', name: 'ABAB 5.5 Chat', description: '平衡性能', version: 'previous', isFree: true },
    ]
  },
  step: {
    name: 'StepFun Step',
    icon: '🚀',
    color: 'from-cyan-500 to-blue-600',
    baseUrl: 'https://api.stepfun.com/v1',
    requiresApiKey: false,
    description: '提供免费试用额度',
    models: [
      { id: 'step-1v-32k', name: 'Step-1V 32K', description: '最新视觉模型', version: 'latest', isFree: true, freeQuota: '免费试用' },
      { id: 'step-1-32k', name: 'Step-1 32K', description: '最新文本模型', version: 'latest', isFree: true, freeQuota: '免费试用' },
      { id: 'step-1v-8k', name: 'Step-1V 8K', description: '快速视觉模型', version: 'latest', isFree: true, freeQuota: '免费试用' },
      { id: 'step-1-8k', name: 'Step-1 8K', description: '快速文本模型', version: 'latest', isFree: true, freeQuota: '免费试用' },
    ]
  },
  siliconflow: {
    name: 'SiliconFlow (第三方)',
    icon: '⚡',
    color: 'from-amber-500 to-yellow-600',
    baseUrl: 'https://api.siliconflow.cn/v1',
    requiresApiKey: false,
    description: '聚合多家模型，免费额度多',
    models: [
      { id: 'Qwen/Qwen2.5-72B-Instruct', name: 'Qwen2.5 72B', description: '开源最强', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'deepseek-ai/DeepSeek-V3', name: 'DeepSeek V3', description: '最新旗舰', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'deepseek-ai/DeepSeek-R1', name: 'DeepSeek R1', description: '推理模型', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'Anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', description: '优秀性价比', version: 'previous', isFree: true, freeQuota: '100 万 tokens/月' },
      { id: 'Qwen/Qwen2-VL-72B-Instruct', name: 'Qwen2 VL 72B', description: '视觉模型', version: 'latest', isFree: true, freeQuota: '100 万 tokens/月' },
    ]
  },
  groq: {
    name: 'Groq',
    icon: '🔥',
    color: 'from-red-500 to-pink-600',
    baseUrl: 'https://api.groq.com/openai/v1',
    requiresApiKey: false,
    description: '超低延迟，免费额度充足',
    models: [
      { id: 'llama-3.1-70b-versatile', name: 'Llama 3.1 70B', description: '最新开源旗舰', version: 'latest', isFree: true, freeQuota: '30 请求/分钟' },
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B', description: '快速响应', version: 'latest', isFree: true, freeQuota: '30 请求/分钟' },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', description: '混合专家模型', version: 'previous', isFree: true, freeQuota: '30 请求/分钟' },
      { id: 'gemma2-9b-it', name: 'Gemma 2 9B', description: '谷歌轻量模型', version: 'latest', isFree: true, freeQuota: '30 请求/分钟' },
    ]
  },
  ollama: {
    name: 'Ollama (本地)',
    icon: '💻',
    color: 'from-violet-500 to-purple-600',
    baseUrl: 'http://localhost:11434/v1',
    requiresApiKey: false,
    description: '本地运行，无需 API Key',
    models: [
      { id: 'llama3.1', name: 'Llama 3.1', description: '最新开源模型', version: 'latest', isFree: true, freeQuota: '本地无限使用' },
      { id: 'llama3', name: 'Llama 3', description: '主流开源模型', version: 'previous', isFree: true, freeQuota: '本地无限使用' },
      { id: 'qwen2.5', name: 'Qwen 2.5', description: '阿里开源模型', version: 'latest', isFree: true, freeQuota: '本地无限使用' },
      { id: 'codellama', name: 'Code Llama', description: '代码专用', version: 'previous', isFree: true, freeQuota: '本地无限使用' },
      { id: 'mistral', name: 'Mistral', description: '欧洲开源模型', version: 'previous', isFree: true, freeQuota: '本地无限使用' },
      { id: 'nomic-embed-text', name: 'Nomic Embed', description: '文本嵌入', version: 'latest', isFree: true, freeQuota: '本地无限使用' },
    ]
  }
}

export default function APIConfig({ config, onConfigChange }) {
  const [provider, setProvider] = useState(config.provider || 'deepseek')
  const [apiKey, setApiKey] = useState(config.apiKey || '')
  const [apiBase, setApiBase] = useState(config.apiBase || '')
  const [modelId, setModelId] = useState(config.modelId || 'deepseek-chat')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showFreeOnly, setShowFreeOnly] = useState(false)

  useEffect(() => {
    const providerConfig = MODEL_PROVIDERS[provider]
    if (providerConfig && !apiBase) {
      setApiBase(providerConfig.baseUrl)
    }
  }, [provider])

  const handleSave = () => {
    const newConfig = {
      provider,
      apiKey,
      apiBase,
      modelId,
      modelName: MODEL_PROVIDERS[provider]?.models.find(m => m.id === modelId)?.name || modelId,
      isFree: MODEL_PROVIDERS[provider]?.models.find(m => m.id === modelId)?.isFree || false,
    }
    onConfigChange(newConfig)
    localStorage.setItem('apiConfig', JSON.stringify(newConfig))
  }

  const handleReset = () => {
    setProvider('deepseek')
    setApiKey('')
    setApiBase('https://api.deepseek.com/v1')
    setModelId('deepseek-chat')
    onConfigChange({
      provider: 'deepseek',
      apiKey: '',
      apiBase: 'https://api.deepseek.com/v1',
      modelId: 'deepseek-chat',
      modelName: 'DeepSeek V3',
      isFree: true
    })
    localStorage.removeItem('apiConfig')
  }

  const handleProviderChange = (newProvider) => {
    setProvider(newProvider)
    const firstModel = MODEL_PROVIDERS[newProvider]?.models[0]
    if (firstModel) {
      setModelId(firstModel.id)
      setApiBase(MODEL_PROVIDERS[newProvider].baseUrl)
    }
  }

  const currentProvider = MODEL_PROVIDERS[provider]
  const filteredModels = showFreeOnly
    ? currentProvider?.models.filter(m => m.isFree)
    : currentProvider?.models

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-blue-900 dark:text-gray-blue-50">
            选择模型提供商
          </h2>
          <button
            onClick={() => setShowFreeOnly(!showFreeOnly)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              showFreeOnly
                ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                : 'bg-gray-blue-100 text-gray-blue-600 dark:bg-gray-blue-700 dark:text-gray-blue-300'
            }`}
          >
            {showFreeOnly ? '🆓 仅显示免费模型' : '📋 显示全部'}
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(MODEL_PROVIDERS).map(([key, p]) => {
            const freeCount = p.models.filter(m => m.isFree).length
            return (
              <button
                key={key}
                onClick={() => handleProviderChange(key)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  provider === key
                    ? 'border-smoke-purple-500 bg-smoke-purple-50 dark:bg-smoke-purple-900/20'
                    : 'border-gray-blue-200 dark:border-gray-blue-700 hover:border-gray-blue-300 dark:hover:border-gray-blue-600'
                }`}
              >
                <div className="text-3xl mb-2">{p.icon}</div>
                <p className="font-medium text-gray-blue-900 dark:text-gray-blue-50 text-sm">
                  {p.name}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  {p.requiresApiKey ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                      付费API
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                      🆓 有免费额度
                    </span>
                  )}
                </div>
                {freeCount > 0 && freeCount < p.models.length && (
                  <p className="text-xs text-gray-blue-500 dark:text-gray-blue-400 mt-1">
                    含 {freeCount}/{p.models.length} 免费模型
                  </p>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-blue-900 dark:text-gray-blue-50">
            选择具体模型
          </h2>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              provider === 'ollama' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/20 dark:text-violet-400' :
              provider === 'deepseek' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400' :
              provider === 'doubao' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400' :
              'bg-smoke-purple-100 text-smoke-purple-700 dark:bg-smoke-purple-900/20 dark:text-smoke-purple-400'
            }`}>
              {currentProvider?.icon} {currentProvider?.name}
            </span>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              currentProvider?.requiresApiKey
                ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                : 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
            }`}>
              {currentProvider?.requiresApiKey ? '💰 付费' : '🆓 免费'}
            </span>
          </div>
        </div>

        <p className="text-sm text-gray-blue-600 dark:text-gray-blue-300 mb-4">
          {currentProvider?.description}
        </p>

        <div className="grid gap-3 max-h-96 overflow-y-auto">
          {filteredModels?.map((model) => (
            <button
              key={model.id}
              onClick={() => setModelId(model.id)}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                modelId === model.id
                  ? 'border-smoke-purple-500 bg-smoke-purple-50 dark:bg-smoke-purple-900/20'
                  : 'border-gray-blue-200 dark:border-gray-blue-700 hover:border-gray-blue-300 dark:hover:border-gray-blue-600'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-blue-900 dark:text-gray-blue-50">
                      {model.name}
                    </h3>
                    {model.isFree ? (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                        🆓 免费
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                        💰 付费
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      model.version === 'latest' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' :
                      model.version === 'previous' ? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' :
                      'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
                    }`}>
                      {model.version === 'latest' ? '✨ 最新' : model.version === 'previous' ? '📦 稳定' : '🧪 实验'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-blue-600 dark:text-gray-blue-300 mt-1">
                    {model.description}
                  </p>
                  {model.freeQuota && (
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                      📊 {model.freeQuota}
                    </p>
                  )}
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  modelId === model.id
                    ? 'border-smoke-purple-500 bg-smoke-purple-500'
                    : 'border-gray-blue-300 dark:border-gray-blue-600'
                }`}>
                  {modelId === model.id && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-gray-blue-900 dark:text-gray-blue-50 mb-6">
          API 配置
        </h2>

        <div className="space-y-6">
          {!currentProvider?.requiresApiKey && provider !== 'ollama' && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">🆓</span>
                <h3 className="font-medium text-green-700 dark:text-green-400">
                  免费额度模型
                </h3>
              </div>
              <p className="text-sm text-green-600 dark:text-green-300">
                此模型提供方有免费额度，API Key 可在官网注册获取。
                点击下方链接获取您的免费 API Key：
              </p>
              <div className="mt-3 space-y-1 text-sm">
                {provider === 'deepseek' && (
                  <p>🌐 <a href="https://platform.deepseek.com/" target="_blank" className="text-blue-600 hover:underline">DeepSeek 平台</a> - 新用户赠送额度</p>
                )}
                {provider === 'doubao' && (
                  <p>🌐 <a href="https://console.volcengine.com/ark" target="_blank" className="text-blue-600 hover:underline">火山引擎</a> - 每模型 50万 tokens/月</p>
                )}
                {provider === 'zhipu' && (
                  <p>🌐 <a href="https://bigmodel.cn/" target="_blank" className="text-blue-600 hover:underline">智谱 AI</a> - 新用户 100万 tokens</p>
                )}
                {provider === 'minimax' && (
                  <p>🌐 <a href="https://api.minimax.chat/" target="_blank" className="text-blue-600 hover:underline">MiniMax</a> - 注册赠送额度</p>
                )}
                {provider === 'step' && (
                  <p>🌐 <a href="https://www.stepfun.com/" target="_blank" className="text-blue-600 hover:underline">StepFun</a> - 免费试用额度</p>
                )}
                {provider === 'siliconflow' && (
                  <p>🌐 <a href="https://www.siliconflow.cn/" target="_blank" className="text-blue-600 hover:underline">SiliconFlow</a> - 聚合多模型，免费额度多</p>
                )}
                {provider === 'groq' && (
                  <p>🌐 <a href="https://console.groq.com/" target="_blank" className="text-blue-600 hover:underline">Groq</a> - 30请求/分钟，超低延迟</p>
                )}
              </div>
            </div>
          )}

          {provider === 'ollama' && (
            <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">💻</span>
                <h3 className="font-medium text-violet-700 dark:text-violet-400">
                  本地模型 (Ollama)
                </h3>
              </div>
              <p className="text-sm text-violet-600 dark:text-violet-300">
                无需 API Key，直接使用本地运行的 Ollama 模型。
                请确保已安装 <a href="https://ollama.com/" target="_blank" className="text-blue-600 hover:underline">Ollama</a> 并下载对应模型。
              </p>
              <div className="mt-3 text-sm text-violet-600 dark:text-violet-300">
                <p>📥 下载模型命令示例：</p>
                <code className="block bg-violet-100 dark:bg-violet-800 p-2 rounded mt-1 text-xs">
                  ollama pull llama3.1
                </code>
              </div>
            </div>
          )}

          {provider !== 'ollama' && (
            <div>
              <label className="block text-sm font-medium text-gray-blue-700 dark:text-gray-blue-300 mb-2">
                API 密钥 <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="请输入您的 API 密钥"
                className="input-field"
              />
              <p className="text-xs text-gray-blue-500 dark:text-gray-blue-400 mt-1">
                🔒 您的 API 密钥将安全存储在本地浏览器中
              </p>
            </div>
          )}

          {provider === 'ollama' && (
            <div>
              <label className="block text-sm font-medium text-gray-blue-700 dark:text-gray-blue-300 mb-2">
                Ollama 地址
              </label>
              <input
                type="text"
                value={apiBase}
                onChange={(e) => setApiBase(e.target.value)}
                className="input-field"
                placeholder="http://localhost:11434/v1"
              />
              <p className="text-xs text-gray-blue-500 dark:text-gray-blue-400 mt-1">
                默认本地地址，如有修改请填写
              </p>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-blue-700 dark:text-gray-blue-300">
                API 基础地址
              </label>
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-smoke-purple-600 hover:text-smoke-purple-700"
              >
                {showAdvanced ? '隐藏高级选项' : '显示高级选项'}
              </button>
            </div>
            <input
              type="text"
              value={apiBase}
              onChange={(e) => setApiBase(e.target.value)}
              className="input-field mt-2"
              placeholder={currentProvider?.baseUrl}
            />
            {showAdvanced && (
              <div className="mt-3 p-3 bg-gray-blue-50 dark:bg-gray-blue-700/30 rounded-lg">
                <p className="text-xs text-gray-blue-600 dark:text-gray-blue-300 mb-2">
                  当前提供商默认地址：
                </p>
                <code className="text-xs text-smoke-purple-600 dark:text-smoke-purple-400 break-all">
                  {currentProvider?.baseUrl}
                </code>
                <p className="text-xs text-gray-blue-500 dark:text-gray-blue-400 mt-2">
                  如使用代理或第三方接口服务，可在此处修改
                </p>
              </div>
            )}
          </div>

          <div className="bg-smoke-purple-50 dark:bg-smoke-purple-900/20 p-4 rounded-xl">
            <h3 className="font-medium text-smoke-purple-700 dark:text-smoke-purple-300 mb-2">
              📋 当前配置
            </h3>
            <div className="text-sm text-gray-blue-700 dark:text-gray-blue-200 space-y-1">
              <p>• 提供商: <span className="font-medium">{currentProvider?.name}</span></p>
              <p>• 模型: <span className="font-medium">{currentProvider?.models.find(m => m.id === modelId)?.name}</span></p>
              <p>• 模型ID: <code className="text-xs">{modelId}</code></p>
              <p>• 类型: <span className={`font-medium ${currentProvider?.models.find(m => m.id === modelId)?.isFree ? 'text-green-600' : 'text-red-600'}`}>
                {currentProvider?.models.find(m => m.id === modelId)?.isFree ? '🆓 免费' : '💰 付费'}
              </span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={handleReset} className="btn-secondary flex-1">
          重置配置
        </button>
        <button onClick={handleSave} className="btn-primary flex-1">
          保存并应用
        </button>
      </div>
    </div>
  )
}