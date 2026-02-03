import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

// 注册新用户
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

    if (existingUser) {
      return NextResponse.json(
        { error: '该手机号已注册，请直接登录' },
        { status: 409 }
      );
    }

    // 创建新用户（使用验证码作为初始密码）
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert({
        phone,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (createError) {
      console.error('创建用户失败:', createError);
      return NextResponse.json(
        { error: '注册失败，请重试' },
        { status: 500 }
      );
    }

    // 使用Supabase Auth创建用户
    const { error: authError } = await supabase.auth.admin.createUser({
      phone,
      phone_confirm: true,
    });

    if (authError) {
      console.error('创建Auth用户失败:', authError);
      // 用户已创建，但Auth用户创建失败，仍可继续
    }

    // 删除已使用的验证码
    await supabase
      .from('verification_codes')
      .delete()
      .eq('phone', phone);

    return NextResponse.json({
      success: true,
      message: '注册成功',
      user: {
        id: newUser.id,
        phone: newUser.phone,
      },
    });
  } catch (error) {
    console.error('注册错误:', error);
    return NextResponse.json(
      { error: '注册失败，请重试' },
      { status: 500 }
    );
  }
}
