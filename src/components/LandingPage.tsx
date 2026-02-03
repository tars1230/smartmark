'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { MessageSquare, ArrowRight, CheckCircle } from 'lucide-react';

export function LandingPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');

  const handleStartChat = () => {
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">智注</span>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-gray-600 hover:text-brand-blue transition-colors">
            功能介绍
          </a>
          <a href="#how-it-works" className="text-gray-600 hover:text-brand-blue transition-colors">
            如何使用
          </a>
          <Button variant="outline" onClick={() => router.push('/login')}>
            登录
          </Button>
          <Button onClick={() => router.push('/register')}>
            注册
          </Button>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            AI驱动的
            <span className="text-brand-blue">商标注册</span>
            智能顾问
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            告别繁琐的商标查询流程。智注AI帮您快速分析品牌名称显著性，
            智能推荐注册类别，评估通过率，让商标注册更简单。
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button size="lg" onClick={() => router.push('/trademark')} className="group">
              立即评估商标
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button size="lg" variant="outline" onClick={handleStartChat}>
              AI 对话咨询
            </Button>
          </div>

          {/* Quick Assessment Banner */}
          <div className="bg-gradient-to-r from-brand-blue/10 to-purple-10 rounded-2xl p-6 mb-12">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  🚀 快速商标评估
                </h3>
                <p className="text-gray-600">
                  输入商标名称 → AI 自动检索数据库 → 给出通过率和修改建议
                </p>
              </div>
              <Button onClick={() => router.push('/trademark')}>
                立即体验
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          {/* Value Proposition Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-16">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-brand-blue" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  智能类别推荐
                </h3>
                <p className="text-gray-600">
                  基于您的业务描述，AI自动匹配最合适的商标注册类别，避免遗漏或选错。
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  通过率预评估
                </h3>
                <p className="text-gray-600">
                  分析品牌名称的显著性，评估注册风险，提供优化建议，提高注册成功率。
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  相似商标检索
                </h3>
                <p className="text-gray-600">
                  实时检索商标数据库，展示完全相同、包含、近似等各类相似商标。
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  完整注册方案
                </h3>
                <p className="text-gray-600">
                  生成包含类别、商品清单、费用预算、时间线的一站式注册方案。
                </p>
              </CardContent>
            </Card>
          </div>

          {/* How it Works */}
          <section id="how-it-works" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              三步完成商标咨询
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-brand-blue text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  1
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  输入品牌名称
                </h3>
                <p className="text-gray-600">
                  告诉我们您想注册的品牌名称和用途
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-brand-blue text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  2
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  AI智能分析
                </h3>
                <p className="text-gray-600">
                  自动分析显著性、推荐类别、评估风险
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-brand-blue text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  3
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  获取注册方案
                </h3>
                <p className="text-gray-600">
                  获得专业的商标注册建议和申请材料
                </p>
              </div>
            </div>
          </section>

          {/* Example Conversation */}
          <section className="bg-gray-50 rounded-2xl p-8 mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              对话示例
            </h2>
            <div className="max-w-2xl mx-auto space-y-4 text-left">
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500 mb-2">用户</p>
                <p className="text-gray-900">
                  我想注册一个品牌叫"极速云"，做跑鞋的
                </p>
              </div>
              <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                <p className="text-sm text-green-600 mb-2">智注 AI</p>
                <p className="text-gray-900">
                  您好！关于"极速云"注册跑鞋品牌，我的初步分析：
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-gray-700">
                  <li><strong>类别建议：</strong>第25类（服装、鞋）为主，<br/>建议同时注册第35类（广告、零售）</li>
                  <li><strong>显著性评估：</strong>中高，"极速云"为暗示词组合，<br/>显著性较好</li>
                  <li><strong>风险提示：</strong>建议前往商标网查询"极速"相关商标</li>
                </ul>
              </div>
            </div>
          </section>

          {/* CTA Bottom */}
          <div className="bg-brand-blue rounded-2xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-4">
              准备好了吗？
            </h2>
            <p className="text-blue-100 mb-6">
              立即开始您的商标注册咨询，全程免费
            </p>
            <Button
              size="lg"
              variant="secondary"
              onClick={handleStartChat}
              className="bg-white text-brand-blue hover:bg-blue-50"
            >
              开始免费咨询
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-gray-500 text-sm">
        <p>© 2024 智注 (SmartMark) - AI驱动的商标注册顾问</p>
        <p className="mt-2">
          免责声明：本服务提供的分析仅供参考，确切商标注册请以中国商标局审查为准。
        </p>
      </footer>
    </div>
  );
}
