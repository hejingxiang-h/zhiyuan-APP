/**
 * API 服务层 - 调用后端接口
 *
 * 后端API基础路径: /api/v1 (相对路径，通过 Vite proxy 转发到 localhost:8003)
 */
const API_BASE_URL = '/api/v1'

// 通用请求函数
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    return result as T
  } catch (error) {
    console.error('API request failed:', error)
    throw error
  }
}

// ============================================
// 排名查询 API
// ============================================

export interface RankQueryParams {
  province: string
  year: number
  subject_category: string
  score: number
}

export interface RankResult {
  score: number
  province: string
  subject_category: string
  rank: number
  same_score_count: number
  reachable_range: {
    min: string
    mid: string
    max: string
  }
  sample_schools: Array<{
    name: string
    probability: number
    tier: string
  }>
}

export async function queryRank(params: RankQueryParams): Promise<RankResult> {
  const result = await request<{ code: number; data: RankResult }>('/rank/query', {
    method: 'POST',
    body: JSON.stringify(params),
  })
  return result.data
}

// ============================================
// 志愿方案 API
// ============================================

export interface SchemeOverview {
  score_utilization: number
  total_count: number
  chong_count: number
  wen_count: number
  bao_count: number
}

export interface SchemeItem {
  id: string
  school_name: string
  major_name: string
  probability: number
  tier: string
  reasons: Array<{
    text: string
    type: string
  }>
}

export interface SchemeResponse {
  overview: SchemeOverview
  schemes: SchemeItem[]
}

export async function getSchemes(): Promise<SchemeResponse> {
  const result = await request<{ code: number; data: SchemeResponse }>('/schemes/list')
  return result.data
}

export async function generateScheme(params: {
  province: string
  year?: number
  subject_category: string
  score: number
}): Promise<SchemeResponse> {
  const result = await request<{ code: number; data: SchemeResponse }>('/schemes/generate', {
    method: 'POST',
    body: JSON.stringify(params),
  })
  return result.data
}

// ============================================
// 方案校验 API
// ============================================

export interface CheckItem {
  id: string
  title: string
  description: string
  status: string
}

export interface ValidateResponse {
  checks: CheckItem[]
}

export async function validateScheme(schemeId?: string): Promise<ValidateResponse> {
  const query = schemeId ? `?scheme_id=${schemeId}` : ''
  const result = await request<{ code: number; data: ValidateResponse }>(`/validation/validate${query}`, {
    method: 'POST',
  })
  return result.data
}

// ============================================
// 用户资料 API
// ============================================

export interface UserProfile {
  profile: {
    name: string
    cohort: string
    province: string
    subject_category: string
    stats: {
      saved_schemes: number
      export_count: number
      max_utilization: number
    }
  }
  saved_schemes: Array<{
    id: number
    date: string
    desc: string
    count: number
    score_utilization: number
    rating: string
  }>
  export_records: Array<{
    id: number
    name: string
    date: string
    size: string
    format: string
  }>
  menu_items: Array<{
    key: string
    label: string
    extra: string
    icon: string
  }>
}

export async function getProfile(): Promise<UserProfile> {
  const result = await request<{ code: number; data: UserProfile }>('/users/profile')
  return result.data
}
