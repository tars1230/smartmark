'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Search, Shield, AlertTriangle, CheckCircle, XCircle, 
  Lightbulb, FileText, DollarSign, Clock, ChevronRight,
  BarChart3, Target, Sparkles, ArrowRight
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

// 流程步骤
type WorkflowStep = 'input' | 'assessing' | 'result' | 'plan';

interface AssessmentResult {
  success: boolean;
  keyword: string;
  passRate: number;
  riskLevel: '低' | '中' | '高';
  reasons: string[];
  suggestions: string[];
  similarTrademarks: {
    exactMatch: Array<{
      name: string;
      regno: string;
      classid: string;
      status: string;
      registrant: string;
      appdate: string;
    }>;
    contains: Array<{
      name: string;
      regno: string;
      classid: string;
      status: string;
      registrant: string;
      appdate: string;
    }>;
    similar: Array<{
      name: string;
      regno: string;
      classid: string;
      status: string;
      registrant: string;
      appdate: string;
    }>;
  };
  scopeNote: string;
  stats: {
    rawCount: number;
    dedupedCount: number;
    variantsCount: number;
  };
}

interface PlanResult {
  success: boolean;
  keyword: string;
  passRate: number;
  categories: Array<{
    id: string;
    name: string;
    core: string;
    tips: string;
    goodsItems: string[];
  }>;
  cost: {
    official: number;
    agency: number;
    total: number;
    currency: string;
  };
  checklist: {
    required: string[];
    recommended: string[];
    tips: string[];
  };
  timeline: Array<{
    stage: string;
    time: string;
    desc: string;
  }>;
  summary: string;
}

export default function TrademarkWorkflowPage() {
  const [step, setStep] = useState<WorkflowStep>('input');
  const [keyword, setKeyword] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [intendedClasses, setIntendedClasses] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
  const [plan, setPlan] = useState<PlanResult | null>(null);

  // 执行商标评估
  const handleAssess = async () => {
    if (!keyword.trim()) {
      setError('请输入商标名称');
      return;
    }

    setLoading(true);
    setError('');
    setStep('assessing');

    try {
      const classIds = intendedClasses
        .split(/[,，\s]+/)
        .map(c => c.trim())
        .filter(Boolean);

      const response = await fetch('/api/trademark/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword,
          intendedClassIds: classIds,
          pages: 2,
          pagesize: 20,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || '评估失败');
      }

      setAssessment(data);
      setStep('result');
    } catch (err: any) {
      setError(err.message || '评估服务暂时不可用');
      setStep('input');
    } finally {
      setLoading(false);
    }
  };

  // 生成注册方案
  const handleGeneratePlan = async () => {
    if (!assessment) return;

    setLoading(true);
    setError('');

    try {
      const classIds = intendedClasses
        .split(/[,，\s]+/)
        .map(c => c.trim())
        .filter(Boolean);

      const response = await fetch('/api/trademark/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: assessment.keyword,
          intendedClassIds: classIds,
          passRate: assessment.passRate,
          businessType,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || '生成方案失败');
      }

      setPlan(data);
    } catch (err: any) {
      setError(err.message || '生成方案失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取风险颜色
  const getRiskColor = (level: string) => {
    switch (level) {
      case '高': return 'text-red-600 bg-red-50 border-red-200';
      case '中': return 'text-amber-600 bg-amber-50 border-amber-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  // 获取通过率颜色
  const getPassRateColor = (rate: number) => {
    if (rate >= 70) return 'text-green-600';
    if (rate >= 50) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">智注</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/chat" className="text-gray-600 hover:text-gray-900">
              AI 对话
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            智能商标注册评估
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            输入您的商标名称，AI 将快速分析注册通过率、评估风险、提供修改建议，
            并生成完整的注册方案。
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {[
              { key: 'input', icon: Search, label: '输入商标' },
              { key: 'assessing', icon: BarChart3, label: '智能评估' },
              { key: 'result', icon: Target, label: '查看结果' },
              { key: 'plan', icon: FileText, label: '生成方案' },
            ].map((s, idx) => (
              <React.Fragment key={s.key}>
                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    step === s.key || 
                    (step === 'result' && s.key === 'assessing') ||
                    (step === 'plan' && ['input', 'assessing', 'result'].includes(s.key))
                      ? 'bg-brand-blue text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}>
                    <s.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-sm font-medium ${
                    step === s.key ? 'text-brand-blue' : 'text-gray-400'
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < 3 && (
                  <ChevronRight className="w-5 h-5 text-gray-300" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step 1: Input */}
        {step === 'input' && (
          <Card className="max-w-2xl mx-auto">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  商标名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="例如：极速云、智选优品"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  业务类型（可选）
                </label>
                <input
                  type="text"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  placeholder="例如：电商平台、教育培训、科技服务"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  目标注册类别（可选）
                </label>
                <input
                  type="text"
                  value={intendedClasses}
                  onChange={(e) => setIntendedClasses(e.target.value)}
                  placeholder="例如：9,35,42 或 9,25,35"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                />
                <p className="mt-1 text-xs text-gray-500">
                  不填写将根据业务类型智能推荐
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <Button
                onClick={handleAssess}
                disabled={loading}
                className="w-full py-3 text-lg"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    正在评估...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    开始智能评估
                  </span>
                )}
              </Button>
            </div>
          </Card>
        )}

        {/* Step 2: Assessing */}
        {step === 'assessing' && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 bg-brand-blue/10 rounded-full flex items-center justify-center">
              <svg className="animate-spin w-10 h-10 text-brand-blue" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">智能评估中...</h2>
            <p className="text-gray-600">正在检索商标数据库并进行多维度分析</p>
            <p className="text-sm text-gray-500 mt-4">这可能需要几秒钟时间</p>
          </div>
        )}

        {/* Step 3: Result */}
        {step === 'result' && assessment && (
          <div className="space-y-6">
            {/* Assessment Header */}
            <Card className="bg-gradient-to-r from-brand-blue/5 to-purple-5 border-brand-blue/20">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {assessment.keyword}
                    </h2>
                    <div className="flex items-center gap-4">
                      <span className={`px-4 py-2 rounded-full text-lg font-bold border ${getRiskColor(assessment.riskLevel)}`}>
                        风险等级：{assessment.riskLevel}
                      </span>
                      <div className="text-left">
                        <p className="text-sm text-gray-500">预估通过率</p>
                        <p className={`text-3xl font-bold ${getPassRateColor(assessment.passRate)}`}>
                          {assessment.passRate}%
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button onClick={handleGeneratePlan} disabled={loading} className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    生成完整注册方案
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>

            {/* Reasons */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-brand-blue" />
                  评估依据
                </h3>
                <div className="space-y-3">
                  {assessment.reasons.map((reason, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="text-lg">{reason.charAt(0)}</span>
                      <span className="text-gray-700">{reason.substring(1)}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-gray-500">{assessment.scopeNote}</p>
              </div>
            </Card>

            {/* Suggestions */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  修改建议
                </h3>
                <div className="space-y-3">
                  {assessment.suggestions.map((suggestion, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <Lightbulb className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{suggestion}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Similar Trademarks */}
            {(assessment.similarTrademarks.exactMatch.length > 0 || 
              assessment.similarTrademarks.contains.length > 0 || 
              assessment.similarTrademarks.similar.length > 0) && (
              <Card>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Search className="w-5 h-5 text-brand-blue" />
                    相似商标检索结果
                  </h3>
                  
                  {/* Exact Match */}
                  {assessment.similarTrademarks.exactMatch.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-sm font-medium text-red-600 mb-3 flex items-center gap-2">
                        <XCircle className="w-4 h-4" />
                        完全相同 ({assessment.similarTrademarks.exactMatch.length})
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50">
                              <th className="text-left p-3 font-medium text-gray-600">商标名称</th>
                              <th className="text-left p-3 font-medium text-gray-600">注册号</th>
                              <th className="text-left p-3 font-medium text-gray-600">类别</th>
                              <th className="text-left p-3 font-medium text-gray-600">状态</th>
                              <th className="text-left p-3 font-medium text-gray-600">注册人</th>
                            </tr>
                          </thead>
                          <tbody>
                            {assessment.similarTrademarks.exactMatch.slice(0, 10).map((item, idx) => (
                              <tr key={idx} className="border-t border-gray-100">
                                <td className="p-3 font-medium text-red-600">{item.name}</td>
                                <td className="p-3 text-gray-600">{item.regno}</td>
                                <td className="p-3 text-gray-600">{item.classid}</td>
                                <td className="p-3">
                                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                                    {item.status}
                                  </span>
                                </td>
                                <td className="p-3 text-gray-600">{item.registrant}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Contains */}
                  {assessment.similarTrademarks.contains.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-sm font-medium text-amber-600 mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        包含近似 ({assessment.similarTrademarks.contains.length})
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50">
                              <th className="text-left p-3 font-medium text-gray-600">商标名称</th>
                              <th className="text-left p-3 font-medium text-gray-600">注册号</th>
                              <th className="text-left p-3 font-medium text-gray-600">类别</th>
                              <th className="text-left p-3 font-medium text-gray-600">状态</th>
                            </tr>
                          </thead>
                          <tbody>
                            {assessment.similarTrademarks.contains.slice(0, 5).map((item, idx) => (
                              <tr key={idx} className="border-t border-gray-100">
                                <td className="p-3 font-medium text-amber-600">{item.name}</td>
                                <td className="p-3 text-gray-600">{item.regno}</td>
                                <td className="p-3 text-gray-600">{item.classid}</td>
                                <td className="p-3">
                                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                                    {item.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Similar */}
                  {assessment.similarTrademarks.similar.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-blue-600 mb-3 flex items-center gap-2">
                        <Search className="w-4 h-4" />
                        近似商标 ({assessment.similarTrademarks.similar.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {assessment.similarTrademarks.similar.slice(0, 20).map((item, idx) => (
                          <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm">
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="text-center p-4">
                <p className="text-2xl font-bold text-gray-900">{assessment.stats.variantsCount}</p>
                <p className="text-sm text-gray-500">检索变体</p>
              </Card>
              <Card className="text-center p-4">
                <p className="text-2xl font-bold text-gray-900">{assessment.stats.rawCount}</p>
                <p className="text-sm text-gray-500">原始命中</p>
              </Card>
              <Card className="text-center p-4">
                <p className="text-2xl font-bold text-gray-900">{assessment.stats.dedupedCount}</p>
                <p className="text-sm text-gray-500">去重后</p>
              </Card>
            </div>
          </div>
        )}

        {/* Step 4: Plan */}
        {plan && (
          <div className="space-y-6">
            {/* Summary Card */}
            <Card className="bg-gradient-to-r from-green-50 to-emerald-5 border-green-200">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    注册方案已生成
                  </h2>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>

                {/* Cost */}
                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div className="text-center p-4 bg-white rounded-xl">
                    <DollarSign className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">官方费用</p>
                    <p className="text-2xl font-bold text-gray-900">¥{plan.cost.official}</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-xl">
                    <DollarSign className="w-8 h-8 text-brand-blue mx-auto mb-2" />
                    <p className="text-sm text-gray-500">代理费用（预估）</p>
                    <p className="text-2xl font-bold text-brand-blue">¥{plan.cost.agency}</p>
                  </div>
                  <div className="text-center p-4 bg-brand-blue rounded-xl">
                    <DollarSign className="w-8 h-8 text-white mx-auto mb-2" />
                    <p className="text-sm text-white/80">总预算</p>
                    <p className="text-3xl font-bold text-white">¥{plan.cost.total}</p>
                  </div>
                </div>

                {/* Timeline */}
                <div className="bg-white rounded-xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-brand-blue" />
                    注册流程时间线
                  </h3>
                  <div className="space-y-4">
                    {plan.timeline.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-4">
                        <div className="w-8 h-8 bg-brand-blue/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-brand-blue">{idx + 1}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-gray-900">{item.stage}</p>
                            <span className="text-sm text-brand-blue font-medium">{item.time}</span>
                          </div>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Categories */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  推荐注册类别 ({plan.categories.length}个)
                </h3>
                <div className="space-y-4">
                  {plan.categories.map((cat) => (
                    <div key={cat.id} className="border border-gray-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-gray-900">
                          第{cat.id}类 {cat.name}
                        </h4>
                        <span className="px-3 py-1 bg-brand-blue/10 text-brand-blue rounded-full text-sm">
                          {cat.tips.split('（')[0]}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-3">{cat.core}</p>
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2">建议注册的商品/服务：</p>
                        <div className="flex flex-wrap gap-2">
                          {cat.goodsItems.map((item, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Checklist */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">注册准备清单</h3>
                
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-red-600 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    必要材料
                  </h4>
                  <ul className="space-y-2">
                    {plan.checklist.required.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center text-red-500 text-xs">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-medium text-amber-600 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    建议准备
                  </h4>
                  <ul className="space-y-2">
                    {plan.checklist.recommended.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center text-amber-500 text-xs">!</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-3">温馨提示</h4>
                  <ul className="space-y-2">
                    {plan.checklist.tips.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="mt-1 w-1.5 h-1.5 bg-gray-400 rounded-full flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <div className="flex gap-4">
              <Button 
                variant="outline" 
                onClick={() => {
                  setStep('input');
                  setAssessment(null);
                  setPlan(null);
                }}
                className="flex-1"
              >
                重新评估
              </Button>
              <Button className="flex-1">
                立即开始注册
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Error */}
        {error && step !== 'input' && (
          <Card className="max-w-2xl mx-auto mt-6">
            <div className="p-6 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <h3 className="text-lg font-bold text-red-600">出错了</h3>
              </div>
              <p className="text-red-600 mb-4">{error}</p>
              <Button variant="outline" onClick={() => {
                setError('');
                setStep('input');
              }}>
                返回重新输入
              </Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
