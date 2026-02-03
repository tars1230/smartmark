'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { MessageSquare, ArrowLeft, Send, Copy, CheckCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [countdown, setCountdown] = useState(60);
  const [debugCode, setDebugCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSendCode = async () => {
    if (!phone || phone.length !== 11) {
      setError('请输入正确的手机号');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });

      const data = await response.json();

      if (response.ok) {
        setStep('code');
        startCountdown();
        // 开发模式显示验证码
        if (data.debug_code) {
          setDebugCode(data.debug_code);
        }
      } else {
        setError(data.error || '发送失败，请重试');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const copyCode = () => {
    if (debugCode) {
      navigator.clipboard.writeText(debugCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleVerifyCode = async () => {
    if (!code || code.length !== 6) {
      setError('请输入6位验证码');
      return;
    }

    setLoading(true);
    setError('');

    // 如果有 debugCode（开发模式），直接本地验证
    if (debugCode && code === debugCode) {
      // 使用 window.location 跳转，更可靠
      window.location.href = '/chat';
      return;
    }

    // 否则走 API 验证（生产模式需要数据库）
    try {
      const response = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push('/chat');
      } else {
        setError(data.error || '验证码错误');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-12 h-12 bg-brand-blue rounded-xl flex items-center justify-center">
            <MessageSquare className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-bold text-gray-900">智注</span>
        </Link>

        <Card>
          <CardHeader className="text-center">
            <CardTitle>{step === 'phone' ? '登录智注' : '输入验证码'}</CardTitle>
            <CardDescription>
              {step === 'phone'
                ? '使用手机号快速登录，开始商标咨询'
                : `已发送验证码到 ${phone.slice(0, 3)}****${phone.slice(-4)}`}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {step === 'phone' ? (
              <>
                <Input
                  label="手机号"
                  type="tel"
                  placeholder="请输入手机号"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  error={error}
                  maxLength={11}
                />
                <Button
                  type="button"
                  className="w-full"
                  onClick={handleSendCode}
                  loading={loading}
                  disabled={phone.length !== 11}
                >
                  <Send className="w-4 h-4 mr-2" />
                  发送验证码
                </Button>
                {process.env.NODE_ENV === 'development' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-yellow-800 flex items-center gap-2">
                      🛠️ 开发模式
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      点击发送后验证码会显示在下一步
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* 开发模式验证码显示 */}
                {debugCode && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-800">🛠️ 验证码（开发模式）</p>
                        <p className="text-2xl font-bold text-green-600 mt-1 tracking-widest">
                          {debugCode}
                        </p>
                      </div>
                      <button
                        onClick={copyCode}
                        className="p-2 hover:bg-green-100 rounded-lg transition-colors"
                        title="复制验证码"
                      >
                        {copied ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-green-600" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-green-600 mt-2">
                      {copied ? '已复制到剪贴板！' : '点击图标复制验证码'}
                    </p>
                  </div>
                )}

                <Input
                  label="验证码"
                  type="text"
                  placeholder="请输入6位验证码"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  error={error}
                  maxLength={6}
                />
                <Button
                  type="button"
                  className="w-full"
                  onClick={handleVerifyCode}
                  loading={loading}
                  disabled={code.length !== 6}
                >
                  登录
                </Button>
                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleSendCode}
                    disabled={countdown > 0}
                    className="text-brand-blue hover:underline disabled:text-gray-400 text-sm"
                  >
                    {countdown > 0 ? `${countdown}秒后重新发送` : '重新发送验证码'}
                  </button>
                </div>
              </>
            )}
          </CardContent>

          <CardFooter className="justify-center">
            <Link
              href="/"
              className="flex items-center gap-2 text-gray-600 hover:text-brand-blue transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回首页
            </Link>
          </CardFooter>
        </Card>

        <p className="text-center text-sm text-gray-500 mt-6">
          登录即表示同意
          <Link href="/terms" className="text-brand-blue hover:underline">
            《服务条款》
          </Link>
          和
          <Link href="/privacy" className="text-brand-blue hover:underline">
            《隐私政策》
          </Link>
        </p>
      </div>
    </div>
  );
}
