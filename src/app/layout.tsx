import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '智注 (SmartMark) - AI驱动的商标注册顾问',
  description: '告别繁琐的商标查询流程。智注AI帮您快速分析品牌名称显著性，智能推荐注册类别，评估通过率，让商标注册更简单。',
  keywords: ['商标注册', 'AI助手', '商标查询', '品牌注册', '尼斯分类'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
