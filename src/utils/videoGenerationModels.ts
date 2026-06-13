export const VIDEO_GENERATION_API_BASE = 'http://wsai.yaboyu.com:7140'

export interface ModelDurationOption {
  duration: number
  points?: number
}

export interface DurationRange {
  min: number
  max: number
}

export interface VideoModelOption {
  label: string
  value: string
  modelId: string
  remark: string
  promptHint: string
  maxPromptLength: number
  durationOptions: ModelDurationOption[]
  durations: number[]
  ratioOptions: string[]
  defaultRatio: string
  defaultDuration: number
  fixedPoints?: number
  isFixedPricing: boolean
  durationRange?: DurationRange
  disabled: boolean
}

export interface CreditPricingGroup {
  name: string
  items: string[]
}

export interface BatchModelChoice {
  index: number
  label: string
  modelName: string
  duration: number
  ratioOptions: string[]
  disabled: boolean
}

export const DEFAULT_VIDEO_MODEL_OPTIONS: VideoModelOption[] = [{
  label: 'Seedance 2.0',
  value: 'sd-2.0',
  modelId: 'seedance_2',
  remark: '适合通用短视频生成。',
  promptHint: '提示词必须小于1500字',
  maxPromptLength: 1500,
  durationOptions: [{ duration: 10, points: 28 }, { duration: 15, points: 36 }],
  durations: [10, 15],
  ratioOptions: ['16:9', '9:16', '1:1'],
  defaultRatio: '16:9',
  defaultDuration: 10,
  isFixedPricing: false,
  disabled: false
}]

export const normalizeModelOption = (model: any): VideoModelOption => {
  const durationOptions = Array.isArray(model?.duration_options)
    ? model.duration_options.map((item: any) => ({
      duration: Number(item?.duration || 0),
      points: item?.points == null ? undefined : Number(item.points)
    })).filter((item: ModelDurationOption) => item.duration > 0)
    : []

  const ratioOptions = Array.isArray(model?.ratio_options)
    ? model.ratio_options.map((item: any) => String(item)).filter(Boolean)
    : []

  const rawPoints = Number(model?.points || 0)
  const isFixedPricing = durationOptions.length === 0 && rawPoints > 0

  let durationRange: DurationRange | undefined
  if (model?.duration_range) {
    const min = Number(model.duration_range.min)
    const max = Number(model.duration_range.max)
    if (min > 0 && max >= min) {
      durationRange = { min, max }
    }
  }

  const durations = durationOptions.map(item => item.duration)
  const defaultDuration = isFixedPricing
    ? (durationRange?.min || 6)
    : (durations[0] || 10)

  return {
    label: String(model?.display_name || model?.model_name || ''),
    value: String(model?.model_name || ''),
    modelId: String(model?.model_id || ''),
    remark: String(model?.remark || ''),
    promptHint: String(model?.prompt_hint || ''),
    maxPromptLength: Number(model?.max_prompt_length || 0),
    durationOptions,
    durations,
    ratioOptions: ratioOptions.length ? ratioOptions : ['16:9'],
    defaultRatio: ratioOptions[0] || '16:9',
    defaultDuration,
    fixedPoints: isFixedPricing ? rawPoints : undefined,
    isFixedPricing,
    durationRange,
    disabled: model?.supports_custom === false || model?.supports_image === false
  }
}

export const isValidVideoModel = (model: VideoModelOption) => {
  if (!model.value || model.disabled) return false
  if (model.isFixedPricing) return (model.fixedPoints || 0) > 0
  return model.durations.length > 0
}

export const buildCreditPricingFromModels = (models: VideoModelOption[]): CreditPricingGroup[] => {
  return models
    .filter(isValidVideoModel)
    .map(model => {
      if (model.isFixedPricing) {
        const rangeText = model.durationRange
          ? ` (${model.durationRange.min}-${model.durationRange.max}秒)`
          : ''
        return {
          name: model.label,
          items: [`固定 ${model.fixedPoints}积分${rangeText}`]
        }
      }
      return {
        name: model.label,
        items: model.durationOptions.map(option => `${option.duration}秒 ${option.points ?? '-'}积分`)
      }
    })
}

export const buildBatchModelChoices = (models: VideoModelOption[]): BatchModelChoice[] => {
  const choices: BatchModelChoice[] = []
  models.filter(isValidVideoModel).forEach(model => {
    if (model.isFixedPricing) {
      choices.push({
        index: choices.length + 1,
        label: `${model.label} 固定${model.fixedPoints}积分`,
        modelName: model.value,
        duration: model.defaultDuration,
        ratioOptions: model.ratioOptions,
        disabled: model.disabled
      })
      return
    }
    model.durationOptions.forEach(option => {
      choices.push({
        index: choices.length + 1,
        label: `${model.label} ${option.duration}s`,
        modelName: model.value,
        duration: option.duration,
        ratioOptions: model.ratioOptions,
        disabled: model.disabled
      })
    })
  })
  return choices
}

export const fetchVideoModels = async (token?: string): Promise<VideoModelOption[]> => {
  const response = await fetch(`${VIDEO_GENERATION_API_BASE}/api/video-generation/models`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/json',
      'accept-token': token || localStorage.getItem('token') || ''
    },
    body: JSON.stringify({})
  })
  if (!response.ok) throw new Error(`模型列表获取失败(${response.status})`)
  const result = await response.json()
  if (result?.code !== 0) throw new Error(result?.msg || '模型列表获取失败')
  return (Array.isArray(result?.data?.items) ? result.data.items : [])
    .map(normalizeModelOption)
    .filter(isValidVideoModel)
}

export const clampDurationForModel = (model: VideoModelOption, duration: number) => {
  if (model.isFixedPricing && model.durationRange) {
    return Math.min(model.durationRange.max, Math.max(model.durationRange.min, duration))
  }
  if (model.durations.includes(duration)) return duration
  return model.defaultDuration
}

export const isDurationValidForModel = (model: VideoModelOption, duration: number) => {
  if (!Number.isInteger(duration) || duration <= 0) return false
  if (model.isFixedPricing) {
    if (!model.durationRange) return true
    return duration >= model.durationRange.min && duration <= model.durationRange.max
  }
  return model.durations.includes(duration)
}
