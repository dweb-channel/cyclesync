import * as jose from 'jose';
import { Phase, Language, AiCyclePrediction, CycleEvent } from '../types';
import { formatDate } from '../utils/dateUtils';
import { validateAiPrediction } from '../utils/validation';
import {
  MIN_VALID_CYCLE_LENGTH,
  MAX_VALID_CYCLE_LENGTH,
  AI_HISTORY_DAYS,
  DEFAULT_CYCLE_LENGTH,
  MS_PER_DAY,
} from '../constants/cycle.constants';
import { getApiKey as getStoredApiKey, hasApiKey } from './storage/apiKeyStorage';

// 强类型消息接口，替代 any[]
interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// 缓存 API Key 以避免每次调用都解密
let cachedApiKey: string | null = null;

const getApiKey = async (): Promise<string> => {
  if (cachedApiKey) return cachedApiKey;

  const key = await getStoredApiKey();
  if (key) {
    cachedApiKey = key;
    return key;
  }

  return process.env.API_KEY || '';
};

// 清除缓存（用于 API Key 更新时）
export const clearApiKeyCache = (): void => {
  cachedApiKey = null;
};

export const isAiConfigured = async (): Promise<boolean> => {
  const configured = await hasApiKey();
  if (configured) return true;

  // Fallback to env
  const envKey = process.env.API_KEY || '';
  return !!envKey && envKey.includes('.');
};

// 同步版本用于初始渲染（使用缓存）
export const isAiConfiguredSync = (): boolean => {
  if (cachedApiKey && cachedApiKey.includes('.')) return true;
  const envKey = process.env.API_KEY || '';
  return !!envKey && envKey.includes('.');
};

const generateToken = async (apiKey: string): Promise<string> => {
  try {
    const [id, secret] = apiKey.split('.');
    if (!id || !secret) throw new Error('Invalid API Key format');

    const secretKey = new TextEncoder().encode(secret);

    const token = await new jose.SignJWT({
      api_key: id,
      timestamp: Date.now()
    })
      .setProtectedHeader({ alg: 'HS256', sign_type: 'SIGN' })
      .setExpirationTime('1h')
      .sign(secretKey);

    return token;
  } catch (e) {
    console.error('Token generation failed', e);
    throw e;
  }
};

// 使用强类型替代 any[]
const callGLM = async (messages: ChatMessage[], temperature = 0.7): Promise<string> => {
  const apiKey = await getApiKey();
  if (!apiKey) throw new Error('No API Key');

  const token = await generateToken(apiKey);

  const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'glm-4-flash',
      messages,
      temperature,
      top_p: 0.7,
      max_tokens: 1024
    })
  });

  if (!response.ok) {
    throw new Error(`GLM API Error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
};

export const getHealthInsight = async (
  phase: Phase,
  cycleDay: number,
  language: Language,
  symptoms: string[] = []
): Promise<string> => {
  const configured = await isAiConfigured();
  if (!configured) {
    return language === 'zh'
      ? '未配置 Zhipu API Key。'
      : 'Zhipu API Key missing.';
  }

  try {
    const langInstruction = language === 'zh'
      ? '请使用中文（简体）回复。'
      : 'Respond in English.';
    const symptomStr = symptoms.length > 0
      ? `用户症状: ${symptoms.join(', ')}.`
      : '无特定症状。';

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `你是一个CycleSync应用的女性健康助手。${langInstruction} 请提供一条简短、温馨且有科学依据的健康建议（不超过2句话）。针对用户当前的生理周期阶段，重点关注营养、轻运动或情绪管理。`
      },
      {
        role: 'user',
        content: `用户当前处于${phase}阶段（周期第${cycleDay}天）。${symptomStr}`
      }
    ];

    const content = await callGLM(messages);
    return content || (language === 'zh' ? '多喝水，注意休息。' : 'Stay hydrated and rest well.');
  } catch (error) {
    console.error('GLM Insight Error:', error);
    return language === 'zh' ? '暂时无法获取建议。' : 'Unable to fetch insight.';
  }
};

export const predictCycle = async (
  events: CycleEvent[],
  language: Language
): Promise<AiCyclePrediction | null> => {
  const configured = await isAiConfigured();
  if (!configured || events.length < 2) return null;

  try {
    const sortedEvents = [...events].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const periodStarts = sortedEvents
      .filter(e => e.type === 'period_start')
      .map(e => e.date);

    if (periodStarts.length < 2) return null;

    // 使用常量计算周期长度
    const cycleLengths: number[] = [];
    for (let i = 1; i < periodStarts.length; i++) {
      const d1 = new Date(periodStarts[i - 1]);
      const d2 = new Date(periodStarts[i]);
      const diff = Math.round((d2.getTime() - d1.getTime()) / MS_PER_DAY);
      if (diff > MIN_VALID_CYCLE_LENGTH && diff < MAX_VALID_CYCLE_LENGTH) {
        cycleLengths.push(diff);
      }
    }

    const avgLength = cycleLengths.length > 0
      ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
      : DEFAULT_CYCLE_LENGTH;
    const lastStart = periodStarts[periodStarts.length - 1];

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - AI_HISTORY_DAYS);

    const recentLogs = sortedEvents
      .filter(e => new Date(e.date) >= cutoff)
      .map(e => {
        const parts = [e.date, e.type];
        if (e.symptoms?.length) parts.push(`症状:[${e.symptoms.join(',')}]`);
        if (e.mood?.length) parts.push(`心情:[${e.mood.join(',')}]`);
        if (e.flow) parts.push(`流量:${e.flow}`);
        return parts.join(' ');
      })
      .join('\n');

    // 计算周期标准差（规律性指标）
    const stdDev = cycleLengths.length > 1
      ? Math.sqrt(cycleLengths.reduce((acc, v) => acc + Math.pow(v - avgLength, 2), 0) / cycleLengths.length)
      : 0;

    const today = formatDate(new Date());
    const langZh = language === 'zh';

    const prompt = langZh ? `
你是一名专业的月经周期分析师。请综合分析用户的历史数据和症状信号，预测下一次月经开始日期。

## 分析数据
- 今天日期: ${today}
- 最后一次月经: ${lastStart}
- 平均周期: ${avgLength} 天
- 周期标准差: ${stdDev.toFixed(1)} 天（越小越规律）

## 最近症状日志
${recentLogs || '无记录'}

## 分析要点
1. 基于平均周期计算基准预测日期
2. 识别PMS症状信号（乳房胀痛、情绪波动、腹痛、疲劳等），这些通常在月经前3-7天出现
3. 如果近期有PMS症状且距离预计日期较近，可适当调整预测
4. 标准差<5天为规律周期(high)，5-10天为中等(medium)，>10天为不规律(low)

## 输出格式（纯JSON，无Markdown代码块）
{
  "nextPeriodDate": "YYYY-MM-DD格式的预测日期",
  "relativeDate": "距今天数的自然表达，如：今天、明天、后天、3天后、下周",
  "predictedCycleLength": 预测的周期长度数字,
  "confidence": "high或medium或low",
  "reasoning": "一句话说明预测依据",
  "symptomAnalysis": "如检测到PMS症状，简述分析结果；否则可为空字符串"
}
` : `
You are an expert menstrual cycle analyst. Analyze the user's history and symptom signals to predict the next period start date.

## Data
- Today: ${today}
- Last period: ${lastStart}
- Average cycle: ${avgLength} days
- Cycle std dev: ${stdDev.toFixed(1)} days (lower = more regular)

## Recent Symptom Logs
${recentLogs || 'No records'}

## Analysis Guidelines
1. Calculate base prediction from average cycle
2. Identify PMS signals (breast tenderness, mood swings, cramps, fatigue) - typically 3-7 days before period
3. Adjust prediction if recent PMS symptoms detected near expected date
4. Confidence: std dev <5 = high, 5-10 = medium, >10 = low

## Output Format (pure JSON, no Markdown)
{
  "nextPeriodDate": "YYYY-MM-DD",
  "relativeDate": "natural expression like: today, tomorrow, in 2 days, next week",
  "predictedCycleLength": number,
  "confidence": "high or medium or low",
  "reasoning": "one sentence explaining the prediction",
  "symptomAnalysis": "PMS symptom analysis if detected, empty string otherwise"
}
`;

    const messages: ChatMessage[] = [
      { role: 'system', content: 'You are an expert menstrual cycle analyst. You speak JSON only.' },
      { role: 'user', content: prompt }
    ];

    const rawText = await callGLM(messages, 0.1);

    // 清理 Markdown 代码块
    let jsonStr = rawText.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    try {
      const result = JSON.parse(jsonStr);
      // 使用验证函数确保类型安全
      if (validateAiPrediction(result)) {
        return result;
      }
      console.warn('AI prediction validation failed', result);
      return null;
    } catch (e) {
      console.warn('Failed to parse GLM JSON', jsonStr);
      return null;
    }
  } catch (error) {
    console.error('GLM Prediction Error:', error);
    return null;
  }
};
