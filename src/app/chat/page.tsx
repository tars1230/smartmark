'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChatMessages, ChatInput } from '@/components/chat/ChatMessages';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn, formatRelativeTime, generateSessionId } from '@/lib/utils';
import { MessageSquare, Plus, History, LogOut, Menu, X, ChevronRight } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

interface Session {
  id: string;
  title: string;
  updated_at: string;
}

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<{ phone: string } | null>(null);

  // 初始化：获取用户信息和会话列表
  useEffect(() => {
    const initChat = async () => {
      try {
        // 检查登录状态
        const response = await fetch('/api/auth/me');
        const data = await response.json();

        if (!response.ok) {
          router.push('/login');
          return;
        }

        setUser(data.user);

        // 获取会话列表
        const sessionsResponse = await fetch('/api/chat/sessions');
        const sessionsData = await sessionsResponse.json();

        if (sessionsResponse.ok) {
          setSessions(sessionsData.sessions || []);
        }
      } catch (error) {
        console.error('初始化失败:', error);
        router.push('/login');
      }
    };

    initChat();
  }, [router]);

  // 加载指定会话的消息
  const loadSession = useCallback(async (sessionId: string) => {
    try {
      const response = await fetch(`/api/chat/sessions/${sessionId}`);
      const data = await response.json();

      if (response.ok) {
        setMessages(data.messages || []);
        setCurrentSessionId(sessionId);
        setSidebarOpen(false);
      }
    } catch (error) {
      console.error('加载会话失败:', error);
    }
  }, []);

  // 创建新会话
  const createNewSession = () => {
    setMessages([]);
    setCurrentSessionId(null);
    setSidebarOpen(false);
  };

  // 发送消息
  const handleSendMessage = async (message: string) => {
    if (!message.trim() || loading) return;

    setLoading(true);

    // 临时添加用户消息到界面
    const tempUserMessage: Message = {
      id: generateSessionId(),
      role: 'user',
      content: message,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          session_id: currentSessionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '发送失败');
      }

      // 添加AI回复
      const aiMessage: Message = {
        id: generateSessionId(),
        role: 'assistant',
        content: data.message,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      setCurrentSessionId(data.session_id);

      // 刷新会话列表
      const sessionsResponse = await fetch('/api/chat/sessions');
      const sessionsData = await sessionsResponse.json();

      if (sessionsResponse.ok) {
        setSessions(sessionsData.sessions || []);
      }
    } catch (error) {
      console.error('发送消息失败:', error);
      // 显示错误提示
      const errorMessage: Message = {
        id: generateSessionId(),
        role: 'assistant',
        content: '抱歉，AI服务暂时不可用，请稍后再试。',
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  // 登出
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200',
          'transform transition-transform duration-200 lg:transform-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-gray-100">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">智注</span>
            </Link>

            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={createNewSession}
            >
              <Plus className="w-4 h-4 mr-2" />
              新建对话
            </Button>
          </div>

          {/* Session list */}
          <div className="flex-1 overflow-y-auto p-2">
            <div className="text-xs font-medium text-gray-500 uppercase px-3 py-2">
              历史记录
            </div>
            {sessions.length === 0 ? (
              <div className="px-3 py-4 text-center text-gray-500 text-sm">
                暂无历史对话
              </div>
            ) : (
              <div className="space-y-1">
                {sessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => loadSession(session.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors',
                      currentSessionId === session.id
                        ? 'bg-brand-blue/10 text-brand-blue'
                        : 'hover:bg-gray-100 text-gray-700'
                    )}
                  >
                    <History className="w-4 h-4 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {session.title || '新对话'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatRelativeTime(session.updated_at)}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User info & logout */}
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">
                  {user?.phone?.slice(-2) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.phone || '用户'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-600 hover:text-red-600"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              退出登录
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center gap-3 p-4 bg-white border-b border-gray-200">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900">智注</span>
          </Link>
        </header>

        {/* Chat area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <ChatMessages messages={messages} loading={loading} />
          <ChatInput
            onSend={handleSendMessage}
            loading={loading}
            placeholder="输入您的问题，例如：我想注册一个品牌叫'极速云'..."
          />
        </div>
      </main>
    </div>
  );
}
