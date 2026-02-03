// 用户相关类型
export interface User {
  id: string;
  email?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

// 对话相关类型
export interface Message {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

// 商标分析相关类型
export interface TrademarkAnalysis {
  brand_name: string;
  category_suggestions: CategorySuggestion[];
  risk_level: 'low' | 'medium' | 'high';
  analysis_summary: string;
  recommendations: string[];
}

export interface CategorySuggestion {
  category_code: string;
  category_name: string;
  sub_categories: string[];
  relevance_score: number;
}

// API 请求/响应类型
export interface ChatRequest {
  message: string;
  session_id?: string;
}

export interface ChatResponse {
  message: string;
  session_id: string;
  analysis?: TrademarkAnalysis;
}

// 表单类型
export interface LoginFormData {
  phone: string;
  code: string;
}

export interface RegisterFormData {
  phone: string;
  code: string;
  password?: string;
}
