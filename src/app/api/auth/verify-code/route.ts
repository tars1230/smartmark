import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { cookies } from 'next/headers';

// 验证验证码并登录
export async function POST(request: NextRequest) {
  try {
    const { phone, code } = await request.json();

    if (!phone || !code) {
      return NextResponse.json(
        { error: '手机号和验证码不能为空' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // 查询验证码
    const { data: verification, error: verifyError } = await supabase
      .from('verification_codes')
      .select('*')
      .eq('phone', phone)
      .eq('code', code)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (verifyError || !verification) {
      return NextResponse.json(
        { error: '验证码错误或已过期' },
        { status: 400 }
      );
    }

    // 检查用户是否已存在
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('phone', phone)
      .single();

    if (!existingUser) {
      // 新用户，提示需要注册
      return NextResponse.json(
        { error: '该手机号未注册，请先注册' },
        { status: 404 }
      );
    }

    // 生成JWT token（Supabase自动处理）
    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password: code, // 使用验证码作为密码
    });

    if (signInError) {
      return NextResponse.json(
        { error: '登录失败，请重试' },
        { status: 500 }
      );
    }

    // 删除已使用的验证码
    await supabase
      .from('verification_codes')
      .delete()
      .eq('phone', phone);

    return NextResponse.json({
      success: true,
      message: '登录成功',
    });
  } catch (error) {
    console.error('验证验证码错误:', error);
    return NextResponse.json(
      { error: '验证失败，请重试' },
      { status: 500 }
    );
  }
}
