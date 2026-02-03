import { NextRequest, NextResponse } from 'next/server';

/**
 * 商标检索API
 * 通过阿里云商标API检索相似商标
 */
const ALI_HOST = 'https://trademark.market.alicloudapi.com';
const ALI_PATH = '/trademark/search';

export async function GET(req: NextRequest) {
  const appcode = process.env.ALI_TRADEMARK_APPCODE;
  
  if (!appcode) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Missing env ALI_TRADEMARK_APPCODE',
        message: '请在环境变量中配置阿里云商标API的AppCode'
      },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get('keyword') || '').trim();
  const pagenum = searchParams.get('pagenum') || '1';
  const pagesize = searchParams.get('pagesize') || '20';
  const ismatch = searchParams.get('ismatch') || '1';

  if (!keyword) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'keyword is required',
        message: '请提供商标名称关键词'
      },
      { status: 400 }
    );
  }

  try {
    const upstream = new URL(ALI_HOST + ALI_PATH);
    upstream.searchParams.set('keyword', keyword);
    upstream.searchParams.set('pagenum', pagenum);
    upstream.searchParams.set('pagesize', pagesize);
    upstream.searchParams.set('ismatch', ismatch);

    const response = await fetch(upstream.toString(), {
      method: 'GET',
      headers: {
        Authorization: `APPCODE ${appcode}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    const text = await response.text();
    
    try {
      const json = JSON.parse(text);
      
      // 格式化返回数据
      return NextResponse.json({
        success: true,
        keyword,
        pagination: {
          page: parseInt(pagenum),
          pageSize: parseInt(pagesize),
          isMatch: ismatch === '1',
        },
        data: json,
        timestamp: new Date().toISOString(),
      }, { status: response.status });
    } catch {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Upstream non-JSON response',
          message: '商标API返回了非JSON格式的响应',
          raw: text.substring(0, 500),
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error('商标检索错误:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        message: '商标检索服务暂时不可用'
      },
      { status: 500 }
    );
  }
}
