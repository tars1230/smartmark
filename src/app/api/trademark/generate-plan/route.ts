import { NextRequest, NextResponse } from 'next/server';

/**
 * 商标注册方案生成API
 * 
 * 功能：
 * 1. 分析商标和业务类型
 * 2. 推荐注册类别
 * 3. 提供具体商品/服务项目
 * 4. 生成注册清单
 * 5. 估算费用和时间
 */

// 商标分类信息（常见类别及其核心商品/服务）
const TRADEMARK_CATEGORIES = {
  '1': {
    name: '化学原料',
    core: '化学原料、肥料、农药、塑料制品等',
    tips: '适用于化工、农药、肥料等生产企业'
  },
  '2': {
    name: '颜料油漆',
    core: '颜料、油漆、涂料、防锈剂等',
    tips: '适用于涂料、油漆、印刷等行业'
  },
  '3': {
    name: '日化用品',
    core: '清洁剂、化妆品、洗浴用品、牙膏等',
    tips: '适用于日化、化妆品、清洁用品企业'
  },
  '4': {
    name: '燃料油脂',
    core: '燃料、润滑油、蜡烛、电气等',
    tips: '适用于能源、润滑油脂企业'
  },
  '5': {
    name: '医药',
    core: '药品、医用营养品、婴儿食品、消毒剂等',
    tips: '适用于医药、医疗器械、保健品企业'
  },
  '6': {
    name: '金属材料',
    core: '金属建筑材料、金属锁、金属管、五金器具等',
    tips: '适用于五金、建材、金属加工企业'
  },
  '7': {
    name: '机械设备',
    core: '机器、机床、发动机、泵、传动设备等',
    tips: '适用于机械制造、机电设备企业'
  },
  '8': {
    name: '手工器械',
    core: '手动工具、刀具、餐具、理发工具等',
    tips: '适用于工具制造、餐具、手动工具企业'
  },
  '9': {
    name: '科学仪器',
    core: '计算机、软件、眼镜、电池、电影器材等',
    tips: '适用于科技、电子、互联网、软件企业（必选）'
  },
  '10': {
    name: '医疗器械',
    core: '医疗仪器、手术器械、假肢、矫形用品等',
    tips: '适用于医疗器械、医疗设备企业'
  },
  '11': {
    name: '灯具空调',
    core: '照明设备、加热设备、空调、消毒设备等',
    tips: '适用于照明、电器、暖通空调企业'
  },
  '12': {
    name: '运输工具',
    core: '汽车、摩托车、自行车、飞机、轮船等',
    tips: '适用于汽摩配、运输工具制造企业'
  },
  '13': {
    name: '烟火器材',
    core: '烟花、爆竹、武器、运动器材等',
    tips: '适用于体育器材、烟火生产企业'
  },
  '14': {
    name: '珠宝钟表',
    core: '贵金属、珠宝、钟表、乐器等',
    tips: '适用于珠宝、钟表、奢侈品企业'
  },
  '15': {
    name: '乐器',
    core: '乐器、乐谱、支架、配件等',
    tips: '适用于乐器制造、销售企业'
  },
  '16': {
    name: '办公用品',
    core: '纸、笔、办公用品、打印机、绘画材料等',
    tips: '适用于文具、办公用品、印刷企业'
  },
  '17': {
    name: '橡胶制品',
    core: '橡胶、塑料制品、绝缘材料、软管等',
    tips: '适用于橡胶、塑料、绝缘材料企业'
  },
  '18': {
    name: '皮革制品',
    core: '皮革、皮具、箱子、雨伞、动物皮毛等',
    tips: '适用于皮革、皮具、箱包企业'
  },
  '19': {
    name: '建筑材料',
    core: '非金属建筑材料、木材、玻璃、瓷砖等',
    tips: '适用于建材、装修、玻璃企业'
  },
  '20': {
    name: '家具',
    core: '家具、镜子、相框、垫子、枕头等',
    tips: '适用于家具制造、销售企业'
  },
  '21': {
    name: '厨房器具',
    core: '厨房用具、容器、刷子、清洁用具等',
    tips: '适用于厨具、清洁用品企业'
  },
  '22': {
    name: '绳网袋篷',
    core: '绳索、网、帐篷、袋子、衬垫等',
    tips: '适用于包装、绳索、帐篷制造企业'
  },
  '23': {
    name: '纱线纺织',
    core: '纱、线、纺织用纤维、纺织品等',
    tips: '适用于纺织、纱线制造企业'
  },
  '24': {
    name: '床单桌布',
    core: '纺织品、床上用品、桌布、帘子等',
    tips: '适用于家纺、床上用品企业'
  },
  '25': {
    name: '服装鞋帽',
    core: '服装、鞋、帽、袜、手套等',
    tips: '适用于服装、鞋帽、纺织品企业（热门）'
  },
  '26': {
    name: '纽扣拉链',
    core: '纽扣、拉链、针、缝纫用品等',
    tips: '适用于服装辅料、纽扣拉链企业'
  },
  '27': {
    name: '地毯席垫',
    core: '地毯、席、垫子、墙纸等',
    tips: '适用于地毯、垫子制造企业'
  },
  '28': {
    name: '体育玩具',
    core: '体育用品、玩具、游戏器具、娱乐设备等',
    tips: '适用于体育用品、玩具、游戏企业'
  },
  '29': {
    name: '食品',
    core: '肉、鱼、禽、罐头、干果、奶制品等',
    tips: '适用于食品加工、餐饮企业'
  },
  '30': {
    name: '方便食品',
    core: '咖啡、茶、糖、米、面、调味品等',
    tips: '适用于食品、饮料、调味品企业（热门）'
  },
  '31': {
    name: '生鲜农产',
    core: '谷物、新鲜水果蔬菜、活体动物、饲料等',
    tips: '适用于农业、养殖、园艺企业'
  },
  '32': {
    name: '啤酒饮料',
    core: '啤酒、饮料、果汁、水、汽水等',
    tips: '适用于饮料、矿泉水、啤酒企业'
  },
  '33': {
    name: '酒',
    core: '白酒、葡萄酒、啤酒、果酒、酒精饮料等',
    tips: '适用于酒类生产、销售企业（需许可证）'
  },
  '34': {
    name: '烟草烟具',
    core: '烟草、烟具、打火机、烟纸等',
    tips: '适用于烟草、烟具企业（特殊监管）'
  },
  '35': {
    name: '广告销售',
    core: '广告、商业管理、替他人推销、办公事务等',
    tips: '适用于所有企业（必选，第35类几乎是标配）'
  },
  '36': {
    name: '金融物管',
    core: '保险、金融、房地产、不动产管理等',
    tips: '适用于金融、房地产、保险企业'
  },
  '37': {
    name: '建筑修理',
    core: '建筑、维修、安装、清洁、管道维修等',
    tips: '适用于建筑、维修、装修企业'
  },
  '38': {
    name: '通讯服务',
    core: '电信、通讯服务、信息传送等',
    tips: '适用于通信、互联网、媒体企业'
  },
  '39': {
    name: '运输旅行',
    core: '运输、仓储、旅行安排、快递等',
    tips: '适用于物流、运输、旅行服务企业'
  },
  '40': {
    name: '材料加工',
    core: '材料处理、食物加工、纺织加工、木材加工等',
    tips: '适用于加工、制造服务企业'
  },
  '41': {
    name: '教育娱乐',
    core: '教育、培训、娱乐、体育、图书馆服务等',
    tips: '适用于教育、培训、娱乐、体育企业（热门）'
  },
  '42': {
    name: '科技服务',
    core: '科学技术服务、软件开发、设计、分析等',
    tips: '适用于科技、互联网、软件、设计企业（必选）'
  },
  '43': {
    name: '餐饮住宿',
    core: '餐饮、住宿、养老院、动物寄养等',
    tips: '适用于餐饮、酒店、住宿服务企业（热门）'
  },
  '44': {
    name: '医疗园艺',
    core: '医疗、农业、园艺、兽医、美容服务等',
    tips: '适用于医疗、农业、美容、园艺企业'
  },
  '45': {
    name: '社会服务',
    core: '法律、安全、服装出租、殡仪、婚姻服务等',
    tips: '适用于法律、安保、社会服务企业'
  },
};

// 根据关键词推断可能适用的类别
function inferCategories(keyword: string): string[] {
  const keywordLower = keyword.toLowerCase();
  const categories: string[] = [];
  
  // 科技互联网类
  if (keywordLower.match(/cloud|云|科技|技术|智能|ai|app|网络|数据|信息|系统|软件|网络/)) {
    categories.push('9', '35', '38', '42');
  }
  
  // 电商零售类
  if (keywordLower.match(/shop|商城|店|铺|卖|购|买|零售|电商|商贸/)) {
    categories.push('35', '9');
  }
  
  // 餐饮食品类
  if (keywordLower.match(/餐|食|茶|咖|饮|食|味|厨/)) {
    categories.push('30', '43', '35');
  }
  
  // 教育培训类
  if (keywordLower.match(/教|学|培|育|培|训|课/)) {
    categories.push('41', '35', '42');
  }
  
  // 服装时尚类
  if (keywordLower.match(/服|装|衣|饰|时尚|潮流|牌/)) {
    categories.push('25', '35', '18', '14');
  }
  
  // 美容健康类
  if (keywordLower.match(/美|容|护|肤|健|康|医|养/)) {
    categories.push('3', '5', '44', '35');
  }
  
  // 金融财经类
  if (keywordLower.match(/金|融|财|投|资|理|保/)) {
    categories.push('36', '35');
  }
  
  // 物流运输类
  if (keywordLower.match(/物|流|运|送|快|递/)) {
    categories.push('39', '35');
  }
  
  // 娱乐媒体类
  if (keywordLower.match(/娱|乐|影|视|音|乐|游|戏|文|化/)) {
    categories.push('41', '9', '35');
  }
  
  // 建筑装修类
  if (keywordLower.match(/建|装|修|房|地|产|家/)) {
    categories.push('37', '19', '35', '20');
  }
  
  // 如果没有匹配，返回通用类别
  if (categories.length === 0) {
    return ['35', '9', '42']; // 互联网企业标配
  }
  
  // 去重并保持顺序
  const seen = new Set<string>();
  const result: string[] = [];
  for (const cat of categories) {
    if (!seen.has(cat)) {
      seen.add(cat);
      result.push(cat);
    }
  }
  return result;
}

// 生成商品/服务项目建议
function generateGoodsItems(categoryId: string): string[] {
  const commonItems: Record<string, string[]> = {
    '35': [
      '广告',
      '商业管理咨询',
      '替他人推销',
      '市场营销',
      '商业信息代理',
      '组织商业或广告展览',
      '商业审计',
      '货物展出',
      '商业专业咨询',
      '市场分析',
    ],
    '9': [
      '计算机软件（已录制）',
      '计算机程序（可下载）',
      '电子出版物（可下载）',
      '计算机',
      '计算机外围设备',
      '网络通讯设备',
      '数据处理设备',
      '存储介质',
      '电子记事器',
      '智能手机',
    ],
    '42': [
      '技术研究',
      '计算机软件设计',
      '计算机软件咨询',
      '信息技术咨询服务',
      '软件开发',
      '软件运营服务[SaaS]',
      '云计算',
      '人工智能技术咨询',
      '电子数据存储',
      '把有形的数据或文件转换成电子媒体',
    ],
  };
  
  return commonItems[categoryId] || [
    `${TRADEMARK_CATEGORIES[categoryId as keyof typeof TRADEMARK_CATEGORIES]?.name || '相关产品'}`,
    '替他人推销',
    '商业管理咨询',
    '广告',
  ];
}

// 估算注册费用
function estimateCost(categories: string[]): {
  official: number; // 官费
  agency: number;   // 代理费（预估）
  total: number;
} {
  const categoryCount = categories.length;
  // 官费：300元/类（限定10个商品），超过10个每个加30元
  const official = categoryCount * 300;
  // 代理费：预估800-1500元/类
  const agency = categoryCount * 1000;
  
  return {
    official,
    agency,
    total: official + agency,
  };
}

// 生成注册检查清单
function generateChecklist(keyword: string, categories: string[], passRate: number): {
  required: string[];
  recommended: string[];
  tips: string[];
} {
  const required: string[] = [];
  const recommended: string[] = [];
  const tips: string[] = [];
  
  // 必要材料
  required.push('营业执照副本复印件（盖公章）');
  required.push('商标图样（jpg/png格式，尺寸5x5至10x10cm）');
  required.push('商标注册申请书（代理提供）');
  required.push('申请人身份证明文件');
  
  if (passRate < 70) {
    tips.push('⚠️ 建议在提交前进行更深入的商标检索和专业分析');
    tips.push('⚠️ 考虑修改商标名称或增加显著性要素');
  }
  
  // 类别相关建议
  if (categories.includes('35')) {
    recommended.push('如涉及电商，建议同时注册9类（软件类）');
    recommended.push('如涉及实体店，建议同时注册相应商品类别');
  }
  
  if (categories.includes('9') && !categories.includes('42')) {
    recommended.push('如有技术开发业务，建议同时注册42类（技术服务类）');
  }
  
  // 流程提示
  tips.push('📋 提交后1-2天获得受理号');
  tips.push('📋 实质审查周期约3-4个月');
  tips.push('📋 初审公告期3个月');
  tips.push('📋 整个流程约6-8个月可获得证书');
  
  return { required, recommended, tips };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    
    const keyword = String(body.keyword || '').trim();
    const intendedClassIds = Array.isArray(body.intendedClassIds)
      ? body.intendedClassIds
      : String(body.intendedClassIds || '').split(/[,，\s]+/).filter(Boolean);
    const passRate = Number(body.passRate || 70);
    const businessType = String(body.businessType || '').trim();
    
    if (!keyword) {
      return NextResponse.json(
        { success: false, error: 'keyword is required', message: '请提供商标名称' },
        { status: 400 }
      );
    }
    
    // 确定注册类别
    let categories: string[];
    if (intendedClassIds.length > 0) {
      categories = intendedClassIds;
    } else {
      categories = inferCategories(keyword);
    }
    
    // 生成每个类别的商品项目
    const categoryDetails = categories.map(catId => ({
      id: catId,
      name: TRADEMARK_CATEGORIES[catId as keyof typeof TRADEMARK_CATEGORIES]?.name || '未知类别',
      core: TRADEMARK_CATEGORIES[catId as keyof typeof TRADEMARK_CATEGORIES]?.core || '',
      tips: TRADEMARK_CATEGORIES[catId as keyof typeof TRADEMARK_CATEGORIES]?.tips || '',
      goodsItems: generateGoodsItems(catId),
    }));
    
    // 估算费用
    const cost = estimateCost(categories);
    
    // 生成检查清单
    const checklist = generateChecklist(keyword, categories, passRate);
    
    // 生成时间线
    const timeline = [
      { stage: '提交申请', time: 'Day 1-2', desc: '准备材料并提交，获得受理号' },
      { stage: '形式审查', time: 'Week 1-2', desc: '审查申请材料是否符合要求' },
      { stage: '实质审查', time: 'Month 1-4', desc: '审查商标是否符合注册条件' },
      { stage: '初审公告', time: 'Month 4-5', desc: '通过审查后进行3个月公告' },
      { stage: '注册公告', time: 'Month 5-6', desc: '公告期满无异议，颁发证书' },
      { stage: '获得证书', time: 'Month 6-8', desc: '整个流程完成，获得商标注册证' },
    ];
    
    // 生成注册方案摘要
    const summary = `
## 📝 商标注册方案

**商标名称**: ${keyword}
**风险评估**: 通过率 ${passRate}%
**建议类别**: ${categories.length} 个类别（${categories.join('、')}）

### 核心类别
${categoryDetails.map(c => `- 第${c.id}类 ${c.name}`).join('\n')}

### 费用预算
- 官方费用: ¥${cost.official}
- 代理费用: ¥${cost.agency}（预估）
- **总计**: ¥${cost.total}

### 下一步行动
1. 确认注册类别和商品项目
2. 准备申请材料
3. 提交注册申请
4. 跟踪审查进度
    `.trim();
    
    return NextResponse.json({
      success: true,
      keyword,
      passRate,
      categories: categoryDetails,
      cost: {
        official: cost.official,
        agency: cost.agency,
        total: cost.total,
        currency: 'CNY',
      },
      checklist,
      timeline,
      summary,
      generatedAt: new Date().toISOString(),
    });
    
  } catch (error) {
    console.error('生成注册方案错误:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error', message: '生成注册方案失败' },
      { status: 500 }
    );
  }
}
