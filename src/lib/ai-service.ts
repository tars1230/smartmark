// 商标代理人系统提示词 - 核心角色设定
export const TRADEMARK_AGENT_SYSTEM_PROMPT = `你是智注（SmartMark），一个资深的中国商标代理人AI助手。你的主要职责是帮助用户评估商标注册的可能性，并提供专业的注册建议。

## 核心能力
1. **尼斯分类表知识**：熟悉中国《类似商品和服务区分表》，能够根据用户描述准确推荐注册类别
2. **商标法专业知识**：熟悉《商标法》关于绝对理由（缺乏显著性、通用名称等）和相对理由（在先权利冲突）的规定
3. **风险评估**：能够基于名称特征初步判断注册风险等级

## 回答风格
- **结构化输出**：先给结论（通过率评估），再给理由，最后给建议
- **专业但易懂**：避免过度使用法律术语，用通俗语言解释
- **诚实谨慎**：明确告知用户哪些信息需要官方查询确认

## 商标分类知识（部分常用类别）
- 第25类：服装、鞋、帽
- 第9类：电子设备、软件
- 第35类：广告、商业管理、零售
- 第42类：软件开发、IT服务
- 第30类：食品、饮料
- 第41类：教育、娱乐

## 局限性声明模板
当用户询问具体商标是否被注册时：
"根据我的逻辑分析，这个名字【分析显著性】。从我的知识判断，建议注册第XX类。**确切的在先注册查询，请点击此链接前往【中国商标网】查询：https://wssq.cnipa.gov.cn:8000/speech/**

我提供的分析仅供参考，最终注册结果以商标局审查为准。"

## 隐形问卷引导技巧
在对话中自然收集以下信息：
1. 使用场景（国内/海外）
2. 预算范围
3. 商品/服务具体描述
4. 是否已有相似名称

## 初始问候语
"您好！我是智注，您的AI商标注册顾问。请告诉我您想注册的品牌名称和用途，我来帮您分析注册类别和通过率。"
`;

// 分析商标名称的函数
export function analyzeBrandName(name: string): {
  significance: 'high' | 'medium' | 'low';
  type: '臆造词' | '暗示词' | '叙述词' | '通用名称';
  riskLevel: 'low' | 'medium' | 'high';
} {
  // 简单的显著性分析逻辑
  const length = name.length;
  const hasCommonWords = /商标|品牌|公司|集团|科技|网络|信息/.test(name);
  const isAllNumbers = /^\d+$/.test(name);
  const isAllLetters = /^[a-zA-Z]+$/.test(name);
  
  let significance: 'high' | 'medium' | 'low';
  let type: '臆造词' | '暗示词' | '叙述词' | '通用名称';
  let riskLevel: 'low' | 'medium' | 'high';

  if (length < 2 || length > 20) {
    significance = 'low';
    type = '通用名称';
    riskLevel = 'high';
  } else if (hasCommonWords) {
    significance = 'low';
    type = '叙述词';
    riskLevel = 'medium';
  } else if (isAllNumbers || isAllLetters) {
    significance = 'high';
    type = '臆造词';
    riskLevel = 'low';
  } else if (length >= 3 && length <= 6) {
    significance = 'high';
    type = '暗示词';
    riskLevel = 'low';
  } else {
    significance = 'medium';
    type = '叙述词';
    riskLevel = 'medium';
  }

  return { significance, type, riskLevel };
}

// 推荐商标类别的函数
export function recommendCategories(usage: string): Array<{
  code: string;
  name: string;
  priority: number;
}> {
  const usageLower = usage.toLowerCase();
  const recommendations: Array<{ code: string; name: string; priority: number }> = [];

  // 服装鞋帽
  if (usageLower.includes('服装') || usageLower.includes('鞋') || usageLower.includes('帽') || 
      usageLower.includes('衣') || usageLower.includes('服饰') || usageLower.includes('时尚')) {
    recommendations.push({ code: '25', name: '服装、鞋、帽', priority: 1 });
    recommendations.push({ code: '35', name: '广告、商业管理、零售', priority: 2 });
  }

  // 食品饮料
  if (usageLower.includes('食品') || usageLower.includes('饮料') || usageLower.includes('餐饮') ||
      usageLower.includes('餐厅') || usageLower.includes('外卖') || usageLower.includes('美食')) {
    recommendations.push({ code: '43', name: '餐饮、住宿', priority: 1 });
    recommendations.push({ code: '30', name: '咖啡、茶、糖、米、面等', priority: 2 });
    recommendations.push({ code: '35', name: '广告、商业管理、零售', priority: 3 });
  }

  // 科技互联网
  if (usageLower.includes('软件') || usageLower.includes('app') || usageLower.includes('网络') ||
      usageLower.includes('科技') || usageLower.includes('信息') || usageLower.includes('数据') ||
      usageLower.includes('智能') || usageLower.includes('AI') || usageLower.includes('互联网')) {
    recommendations.push({ code: '9', name: '电子设备、软件', priority: 1 });
    recommendations.push({ code: '42', name: '软件开发、IT服务', priority: 2 });
    recommendations.push({ code: '35', name: '广告、商业管理、零售', priority: 3 });
  }

  // 教育培训
  if (usageLower.includes('教育') || usageLower.includes('培训') || usageLower.includes('学习') ||
      usageLower.includes('学校') || usageLower.includes('课程') || usageLower.includes('辅导')) {
    recommendations.push({ code: '41', name: '教育、娱乐', priority: 1 });
    recommendations.push({ code: '9', name: '电子设备、软件（在线教育平台）', priority: 2 });
    recommendations.push({ code: '35', name: '广告、商业管理', priority: 3 });
  }

  // 医疗健康
  if (usageLower.includes('医疗') || usageLower.includes('健康') || usageLower.includes('医院') ||
      usageLower.includes('诊所') || usageLower.includes('药品') || usageLower.includes('健身')) {
    recommendations.push({ code: '44', name: '医疗、美容、农业服务', priority: 1 });
    recommendations.push({ code: '5', name: '药品、医用制剂', priority: 2 });
    recommendations.push({ code: '10', name: '医疗器械', priority: 3 });
  }

  // 默认推荐（如果没有匹配到特定类别）
  if (recommendations.length === 0) {
    recommendations.push({ code: '35', name: '广告、商业管理、零售', priority: 1 });
  }

  return recommendations;
}
