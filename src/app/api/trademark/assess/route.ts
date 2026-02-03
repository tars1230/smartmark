import { NextRequest, NextResponse } from 'next/server';

/**
 * 商标评估API
 * 
 * 功能：
 * 1. 多维度检索商标（精确匹配+近似匹配+变体检索）
 * 2. 风险评估与通过率分析
 * 3. 相似商标展示
 * 4. 修改建议生成
 */

interface TrademarkHit {
  name?: string;
  regno?: string;
  classid?: string;
  appdate?: string;
  status?: string;
  registrant?: string;
  agent?: string;
  pic?: string;
}

// 标准化处理函数
function normalize(s: string): string {
  if (!s) return '';
  return s.toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[·•・\-_—]/g, '')
    .replace(/[()（）]/g, '');
}

// 生成商标变体
function generateVariants(keyword: string): string[] {
  const raw = keyword.trim();
  const variants = new Set<string>();
  
  if (raw) variants.add(raw);
  
  // 去除空格
  const noSpace = raw.replace(/\s+/g, '');
  if (noSpace) variants.add(noSpace);
  
  // 去除特殊符号
  const noSymbol = raw.replace(/[·•・\-_—]/g, '');
  if (noSymbol) variants.add(noSymbol);
  
  // 小写化
  const lower = raw.toLowerCase();
  if (lower) variants.add(lower);
  
  // 仅保留英文字符
  const onlyLetters = raw.replace(/[^a-zA-Z]/g, '');
  if (onlyLetters && onlyLetters.length >= 2) variants.add(onlyLetters);
  
  // 仅保留中文字符
  const onlyCJK = raw.replace(/[^\u4e00-\u9fff]/g, '');
  if (onlyCJK && onlyCJK.length >= 1) variants.add(onlyCJK);
  
  return Array.from(variants).slice(0, 5); // 限制变体数量
}

// 去重处理
function deduplicateHits(hits: TrademarkHit[]): TrademarkHit[] {
  const seen = new Set<string>();
  const result: TrademarkHit[] = [];
  
  for (const hit of hits) {
    const key = [normalize(hit.name || ''), hit.regno || '', hit.classid || ''].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(hit);
  }
  
  return result;
}

// 调用搜索API
async function callSearch(origin: string, keyword: string, pagenum: number, pagesize: number, ismatch: number) {
  const url = new URL(`${origin}/api/trademark/search`);
  url.searchParams.set('keyword', encodeURIComponent(keyword));
  url.searchParams.set('pagenum', String(pagenum));
  url.searchParams.set('pagesize', String(pagesize));
  url.searchParams.set('ismatch', String(ismatch));
  
  const response = await fetch(url.toString(), { 
    method: 'GET', 
    cache: 'no-store' 
  });
  
  const text = await response.text();
  
  try {
    const data = JSON.parse(text);
    return {
      httpStatus: response.status,
      data,
      list: data?.data?.result?.list || [],
    };
  } catch {
    return {
      httpStatus: response.status,
      data: {},
      list: [],
      error: text.substring(0, 200),
    };
  }
}

// 风险分类与通过率评估
function assessRisk(keyword: string, hits: TrademarkHit[], intendedClassIds: string[]): {
  passRate: number;
  riskLevel: '低' | '中' | '高';
  reasons: string[];
  similarTrademarks: {
    exactMatch: TrademarkHit[];
    contains: TrademarkHit[];
    similar: TrademarkHit[];
  };
} {
  const kw = normalize(keyword);
  const intended = new Set((intendedClassIds || []).map(id => String(id).trim()).filter(Boolean));
  
  const exactMatch: TrademarkHit[] = [];
  const contains: TrademarkHit[] = []; // 名称包含关键词
  const similar: TrademarkHit[] = [];  // 近似名称
  const others: TrademarkHit[] = [];
  
  for (const hit of hits) {
    const name = normalize(hit.name || '');
    const classId = String(hit.classid || '').trim();
    const isIntendedClass = intended.size === 0 || intended.has(classId);
    
    // 完全匹配
    if (name === kw) {
      exactMatch.push(hit);
    } 
    // 包含关系（商标包含关键词或关键词包含商标）
    else if (name.includes(kw) || kw.includes(name)) {
      contains.push(hit);
    } 
    // 近似判断（简单相似度）
    else if (kw.length >= 2 && name.length >= 2) {
      // 检查是否有共同子串
      const commonSubstrings = findCommonSubstrings(kw, name);
      if (commonSubstrings.some(cs => cs.length >= Math.min(kw.length, name.length) * 0.6)) {
        similar.push(hit);
      } else {
        others.push(hit);
      }
    } else {
      others.push(hit);
    }
  }
  
  // 计算通过率和风险等级
  let passRate = 85; // 默认通过率
  let riskLevel: '低' | '中' | '高' = '低';
  const reasons: string[] = [];
  
  // 精确匹配分析
  const exactInIntended = exactMatch.filter(h => 
    intended.size === 0 || intended.has(String(h.classid || '').trim())
  );
  
  if (exactInIntended.length > 0) {
    passRate = Math.max(0, 20 - exactInIntended.length * 15);
    riskLevel = '高';
    reasons.push(`⚠️ 在目标类别中发现${exactInIntended.length}个完全相同的在先商标（${exactInIntended.map(h => h.name).join('、')}），注册冲突风险极高`);
  } else if (exactMatch.length > 0) {
    passRate = Math.max(0, 40 - exactMatch.length * 10);
    riskLevel = '高';
    reasons.push(`⚠️ 发现${exactMatch.length}个完全相同的在先商标（${exactMatch.map(h => h.name).join('、')}），需避开相同类别`);
  }
  
  // 包含关系分析
  const containsInIntended = contains.filter(h => 
    intended.size === 0 || intended.has(String(h.classid || '').trim())
  );
  
  if (riskLevel !== '高' && containsInIntended.length > 0) {
    passRate = Math.max(0, passRate - 25);
    riskLevel = '中';
    reasons.push(`🔶 在目标类别中发现${containsInIntended.length}个包含近似名称的商标（${containsInIntended.slice(0, 3).map(h => h.name).join('、')}），存在被驳回风险`);
  } else if (riskLevel !== '高' && contains.length > 0) {
    passRate = Math.max(0, passRate - 15);
    if (riskLevel === '低') riskLevel = '中';
    reasons.push(`🔶 发现${contains.length}个名称包含/被包含的近似商标，建议进一步分析`);
  }
  
  // 近似商标分析
  const similarInIntended = similar.filter(h => 
    intended.size === 0 || intended.has(String(h.classid || '').trim())
  );
  
  if (riskLevel !== '高' && similarInIntended.length > 0) {
    passRate = Math.max(0, passRate - 15);
    if (riskLevel === '低') riskLevel = '中';
    reasons.push(`🔸 在目标类别中发现${similarInIntended.length}个近似名称的商标（${similarInIntended.slice(0, 3).map(h => h.name).join('、')}），需专业判断`);
}
  
  // 如果通过率仍然很高，且没有发现冲突
  if (passRate >= 70 && reasons.length === 0) {
    reasons.push(`✅ 在本次检索范围内未发现明显冲突商标，通过率较高`);
  }
  
  // 限制通过率范围
  passRate = Math.max(5, Math.min(95, passRate));
  
  return {
    passRate,
    riskLevel,
    reasons,
    similarTrademarks: {
      exactMatch,
      contains,
      similar: similar.slice(0, 10),
    },
  };
}

// 查找公共子串
function findCommonSubstrings(str1: string, str2: string): string[] {
  const substrings: string[] = [];
  const maxLen = Math.min(str1.length, str2.length);
  
  for (let len = maxLen; len >= 2; len--) {
    for (let i = 0; i <= str1.length - len; i++) {
      const sub = str1.substring(i, i + len);
      if (str2.includes(sub)) {
        substrings.push(sub);
      }
    }
  }
  
  // 去重
  const seen = new Set<string>();
  const result: string[] = [];
  for (const sub of substrings) {
    if (!seen.has(sub)) {
      seen.add(sub);
      result.push(sub);
    }
  }
  return result;
}

// 生成修改建议
function generateSuggestions(keyword: string, assessment: ReturnType<typeof assessRisk>): string[] {
  const suggestions: string[] = [];
  const { riskLevel, similarTrademarks } = assessment;
  
  if (riskLevel === '高') {
    suggestions.push(`💡 建议直接更换商标名称，当前名称存在高冲突风险`);
    
    if (similarTrademarks.exactMatch.length > 0) {
      const names = similarTrademarks.exactMatch.slice(0, 3).map(h => h.name).join('、');
      suggestions.push(`💡 已有的近似商标包括：${names}，可考虑在这些基础上添加独特识别要素`);
    }
    
    suggestions.push(`💡 如必须使用，建议添加显著前缀或后缀（如：${keyword}星球、${keyword}研究所）`);
    suggestions.push(`💡 或考虑更换商标类型（如图形商标替代文字商标）`);
  } else if (riskLevel === '中') {
    suggestions.push(`💡 建议优化商标名称以提高通过率`);
    
    if (similarTrademarks.contains.length > 0) {
      suggestions.push(`💡 避免使用包含关系，可添加独特词汇区分（如：我的${keyword}、新${keyword}）`);
    }
    
    if (similarTrademarks.similar.length > 0) {
      suggestions.push(`💡 与近似商标的区分度不足，建议增加差异化元素`);
    }
    
    suggestions.push(`💡 考虑在目标类别之外也进行检索，确保全面覆盖`);
  } else {
    suggestions.push(`✅ 当前名称通过率较高，建议进行下一步`);
    suggestions.push(`💡 可进一步确定具体商品/服务项目以完善注册方案`);
  }
  
  return suggestions;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    
    const keyword = String(body.keyword || '').trim();
    const intendedClassIds = Array.isArray(body.intendedClassIds) 
      ? body.intendedClassIds.map(String) 
      : (String(body.intendedClassIds || '').split(/[,，\s]+/).filter(Boolean));
    
    // 检索参数
    const pages = Math.max(1, Math.min(5, Number(body.pages || 2)));
    const pagesize = Math.max(10, Math.min(50, Number(body.pagesize || 20)));
    
    if (!keyword) {
      return NextResponse.json(
        { success: false, error: 'keyword is required', message: '请提供商标名称' },
        { status: 400 }
      );
    }
    
    const { origin } = new URL(req.url);
    const variants = generateVariants(keyword);
    
    // 构建搜索任务
    const searchTasks: Array<{ variant: string; ismatch: number; page: number }> = [];
    for (const variant of variants) {
      for (const ismatch of [1, 0]) {
        for (let p = 1; p <= pages; p++) {
          searchTasks.push({ variant, ismatch, page: p });
        }
      }
    }
    
    // 执行搜索
    const allHits: TrademarkHit[] = [];
    const searchMeta: Array<{
      variant: string;
      ismatch: number;
      page: number;
      status: number;
      total: number;
      returned: number;
    }> = [];
    
    for (const task of searchTasks) {
      const result = await callSearch(origin, task.variant, task.page, pagesize, task.ismatch);
      const list = result.list || [];
      allHits.push(...list);
      
      searchMeta.push({
        variant: task.variant,
        ismatch: task.ismatch,
        page: task.page,
        status: result.httpStatus,
        total: result.data?.data?.result?.total || 0,
        returned: list.length,
      });
    }
    
    // 去重
    const dedupedHits = deduplicateHits(allHits);
    
    // 评估风险
    const assessment = assessRisk(keyword, dedupedHits, intendedClassIds);
    
    // 生成建议
    const suggestions = generateSuggestions(keyword, assessment);
    
    // 生成检索范围说明
    const scopeNote = `本次检索覆盖：变体${variants.length}个 × (精确+近似) × 每组${pages}页，每页${pagesize}条。` +
      `如需更全面结果，可增加翻页深度或检索更多变体。`;
    
    return NextResponse.json({
      success: true,
      keyword,
      intendedClassIds,
      passRate: assessment.passRate,
      riskLevel: assessment.riskLevel,
      reasons: assessment.reasons,
      suggestions,
      similarTrademarks: {
        exactMatch: assessment.similarTrademarks.exactMatch.slice(0, 10),
        contains: assessment.similarTrademarks.contains.slice(0, 10),
        similar: assessment.similarTrademarks.similar.slice(0, 10),
      },
      scopeNote,
      searchMeta,
      stats: {
        rawCount: allHits.length,
        dedupedCount: dedupedHits.length,
        variantsCount: variants.length,
      },
      timestamp: new Date().toISOString(),
    });
    
  } catch (error) {
    console.error('商标评估错误:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error', message: '商标评估服务暂时不可用' },
      { status: 500 }
    );
  }
}
