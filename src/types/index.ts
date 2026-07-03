/** 选科类型 */
export type SubjectType = '3+1+2' | '3+3' | 'old'

/** 首选科目 */
export type PrimarySubject = '物理' | '历史'

/** 专业分类 */
export interface MajorCategory {
  id: string
  name: string
}

/** 具体专业 */
export interface Major {
  id: string
  name: string
  categoryId: string
  selected: boolean
}

/** 成绩录入表单 */
export interface ScoreForm {
  province: string
  subjectType: SubjectType
  primarySubject: PrimarySubject
  score: number
  year: number
}

/** 排名结果 */
export interface RankResult {
  score: number
  province: string
  subjectCategory: string
  provinceRank: number
  sameScoreCount: number
  reachableRange: {
    min: string  // e.g. "211院校"
    mid: string  // e.g. "双一流"
    max: string  // e.g. "985院校"
  }
  sampleSchools: SchoolPreview[]
}

/** 院校预览 */
export interface SchoolPreview {
  name: string
  probability: number  // 0-100
  tier: 'chong' | 'wen' | 'bao'  // 冲/稳/保
}

/** 方案等级 */
export type SchemeTier = 'chong' | 'wen' | 'bao'

/** 志愿方案条目 */
export interface SchemeItem {
  id: string
  schoolName: string
  majorName: string
  probability: number
  tier: SchemeTier
  reasons: SchemeReason[]
}

/** 推荐理由标签 */
export interface SchemeReason {
  text: string
  type: 'danger' | 'warning' | 'success' | 'info'
}

/** 方案概览 */
export interface SchemeOverview {
  scoreUtilization: number  // 0-100
  totalCount: number
  chongCount: number
  wenCount: number
  baoCount: number
}

/** 校验检查项 */
export interface CheckItem {
  id: string
  title: string
  description: string
  status: 'pass' | 'warning' | 'fail'
}

/** 偏好设置步骤 */
export interface PreferenceStep {
  step: number
  totalSteps: number
  title: string
  question: string
  hint?: string
}
