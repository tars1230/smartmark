import { NextRequest, NextResponse } from 'next/server';

// 发送验证码
export async function POST(request: NextRequest) {
  try {
    const { phone, type = 'login' } = await request.json();

    if (!phone || phone.length !== 11) {
      return NextResponse.json(
        { error: '请输入正确的手机号' },
        { status: 400 }
      );
    }

    // 生成6位随机验证码
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // 开发模式：直接返回验证码，不走数据库
    if (process.env.NODE_ENV === 'development') {
      console.log(`\n`);
      console.log(`╔════════════════════════════════════════════════╗`);
      console.log(`║           🛠️  开发模式 - 验证码                    ║`);
      console.log(`╠════════════════════════════════════════════════╣`);
      console.log(`║  手机号: ${phone}                            ║`);
      console.log(`║  验证码: ${code}                              ║`);
      console.log(`║  有效期: 5分钟                                ║`);
      console.log(`╚════════════════════════════════════════════════╝\n`);

      return NextResponse.json({
        success: true,
        message: '验证码已发送',
        debug_code: code, // 开发模式返回验证码
      });
    }

    // 生产模式：保存到数据库
    const { createClient } = await import('@/lib/supabase-server');
    const supabase = createClient();

    // 验证码有效期5分钟
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    // 保存验证码到数据库
    const { error } = await supabase
      .from('verification_codes')
      .upsert({
        phone,
        code,
        type,
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
      }, {
        onConflict: 'phone',
      });

    if (error) {
      console.error('保存验证码失败:', error);
      return NextResponse.json(
        { error: '发送失败，请重试' },
        { status: 500 }
      );
    }

    // TODO: 实际项目中这里应该调用短信服务API发送验证码

    return NextResponse.json({
      success: true,
      message: '验证码已发送',
    });
  } catch (error) {
    console.error('发送验证码错误:', error);
    return NextResponse.json(
      { error: '发送失败，请重试' },
      { status: 500 }
    );
  }
}
