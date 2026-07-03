/**
 * 志愿填报方案生成服务 - 前端API封装
 * 调用后端API接口
 */

const API_BASE_URL = 'http://localhost:8000/api/v1'

/**
 * 获取志愿方案列表
 * @returns {Promise<Object>} 志愿方案数据
 */
export async function getSchemes() {
  try {
    const response = await fetch(`${API_BASE_URL}/schemes/list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()

    if (result.code !== 0) {
      throw new Error(result.message || '获取方案失败')
    }

    return result.data
  } catch (error) {
    console.error('获取方案失败:', error)
    throw error
  }
}

/**
 * 调用AI生成志愿方案
 * @param {Object} userProfile - 用户档案
 * @returns {Promise<Object>} 生成的志愿方案
 */
export async function generateSchemesByAI(userProfile) {
  try {
    const response = await fetch(`${API_BASE_URL}/schemes/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        score: userProfile.score,
        province: userProfile.province,
        subject_type: userProfile.subject_type,
        primary_subject: userProfile.primary_subject || '物理'
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()

    if (result.code !== 0) {
      throw new Error(result.message || '生成方案失败')
    }

    // 检查是否真的是AI生成的数据
    if (result.meta && result.meta.mode === 'ai') {
      console.log('✅ 使用DeepSeek AI生成的数据')
    } else {
      console.warn('⚠️ 使用的是模拟数据，请检查DeepSeek API配置')
    }

    return result.data
  } catch (error) {
    console.error('AI生成方案失败:', error)
    throw error  // 不再返回模拟数据，直接抛出错误
  }
}

/**
 * 生成模拟的志愿方案数据（前端备用）
 * @param {Object} userProfile - 用户档案
 * @returns {Object} 模拟的志愿方案数据
 */
function generateMockSchemes(userProfile) {
  const score = userProfile.score || 600
  const province = userProfile.province || '未知'
  
  // 根据分数生成不同难度的方案
  let schools, probabilityBase
  if (score >= 650) {
    schools = ['清华大学', '北京大学', '复旦大学', '上海交通大学', '浙江大学']
    probabilityBase = 30
  } else if (score >= 600) {
    schools = ['中山大学', '华南理工大学', '暨南大学', '深圳大学', '华南师范大学']
    probabilityBase = 50
  } else {
    schools = ['广东工业大学', '广州大学', '广东外语外贸大学', '华南农业大学', '汕头大学']
    probabilityBase = 70
  }
  
  const schemes = []
  const tiers = ['chong', 'wen', 'bao']
  
  for (let i = 0; i < 15; i++) {
    const school = schools[i % schools.length]
    const tier = tiers[Math.floor(i / 5)]
    
    let probability = probabilityBase
    if (tier === 'chong') probability -= 10
    if (tier === 'bao') probability += 10
    probability = Math.max(10, Math.min(95, probability + Math.floor(Math.random() * 20) - 10))
    
    schemes.push({
      id: String(i + 1),
      school_name: school,
      major_name: ['计算机科学与技术', '软件工程', '数据科学', '人工智能', '电子信息'][i % 5],
      probability: probability,
      tier: tier,
      reasons: [
        { text: `根据你的分数${score}分，该校录取概率${probability}%`, type: 'info' },
        { text: '该校该专业就业前景良好', type: 'success' }
      ]
    })
  }
  
  return {
    overview: {
      score_utilization: 85,
      total_count: schemes.length,
      chong_count: schemes.filter(s => s.tier === 'chong').length,
      wen_count: schemes.filter(s => s.tier === 'wen').length,
      bao_count: schemes.filter(s => s.tier === 'bao').length
    },
    schemes: schemes
  }
}

/**
 * 测试DeepSeek连接
 * @returns {Promise<Object>} 测试结果
 */
export async function testDeepSeekConnection() {
  try {
    const response = await fetch(`${API_BASE_URL}/schemes/test-deepseek`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('测试DeepSeek连接失败:', error)
    throw error
  }
}

/**
 * 校验志愿方案
 * @param {Object} schemeData - 志愿方案数据
 * @returns {Promise<Object>} 校验结果
 */
export async function validateSchemeByAI(schemeData) {
  try {
    const response = await fetch(`${API_BASE_URL}/schemes/validate-by-ai`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        scheme_data: schemeData
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()

    if (result.code !== 0) {
      throw new Error(result.message || '校验方案失败')
    }

    return result.data
  } catch (error) {
    console.error('AI校验方案失败:', error)
    throw error
  }
}
