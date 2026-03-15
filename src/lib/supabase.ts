import { createClient } from '@supabase/supabase-js'

// 环境变量已在服务器 .env.local 中配置
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // 这是你的 Service Role Key

// 1. 前端使用的客户端（仅用 anon key，权限有限）
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 2. 后端 API 使用的管理员客户端（必须用 service role key，可绕过 RLS）
// 【关键修复】这里第二个参数必须是 supabaseServiceKey
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})