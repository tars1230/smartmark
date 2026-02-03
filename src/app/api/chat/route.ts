import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { TRADEMARK_AGENT_SYSTEM_PROMPT, recommendCategories } from '@/lib/ai-service';

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();

    // 验证用户登录状态
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }

    const { message, session_id } = await request.json();

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      );
    }

    // 如果没有session_id，创建一个新的
    let currentSessionId = session_id;

    if (!currentSessionId) {
      const { data: newSession, error: sessionError } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (sessionError) {
        console.error('创建会话失败:', sessionError);
        return NextResponse.json(
          { error: '创建会话失败' },
          { status: 500 }
        );
      }

      currentSessionId = newSession.id;
    }

    // 保存用户消息
    const { data: userMessage, error: saveUserMsgError } = await supabase
      .from('messages')
      .insert({
        session_id: currentSessionId,
        role: 'user',
        content: message,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (saveUserMsgError) {
      console.error('保存用户消息失败:', saveUserMsgError);
    }

    // 获取会话历史（最近10条消息）
    const { data: history } = await supabase
      .from('messages')
      .select('role, content')
      .eq('session_id', currentSessionId)
      .order('created_at', { ascending: true })
      .limit(20);

    // 构建消息历史
    const messages = [
      { role: 'system', content: TRADEMARK_AGENT_SYSTEM_PROMPT },
      ...(history || []).map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    // 调用 DeepSeek API
    const deepseekResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    if (!deepseekResponse.ok) {
      console.error('DeepSeek API 错误:', await deepseekResponse.text());
      throw new Error('AI服务暂时不可用');
    }

    const aiData = await deepseekResponse.json();
    const aiMessage = aiData.choices[0]?.message?.content;

    if (!aiMessage) {
      throw new Error('AI响应为空');
    }

    // 保存AI消息
    const { data: assistantMessage, error: saveAiMsgError } = await supabase
      .from('messages')
      .insert({
        session_id: currentSessionId,
        role: 'assistant',
        content: aiMessage,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (saveAiMsgError) {
      console.error('保存AI消息失败:', saveAiMsgError);
    }

    // 更新会话时间
    await supabase
      .from('chat_sessions')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', currentSessionId);

    return NextResponse.json({
      message: aiMessage,
      session_id: currentSessionId,
    });
  } catch (error) {
    console.error('AI对话错误:', error);
    return NextResponse.json(
      { error: 'AI服务暂时不可用，请稍后再试' },
      { status: 500 }
    );
  }
}
