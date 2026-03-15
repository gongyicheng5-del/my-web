import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: '请提供邮箱和密码' },
        { status: 400 }
      )
    }

    const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password
    })

    if (authError) {
      console.error('Auth 登录错误:', authError)
      const errorMessage = authError.message === 'Invalid login credentials'
        ? '账号或密码错误'
        : authError.message
      return NextResponse.json(
        { error: errorMessage },
        { status: 401 }
      )
    }

    const userId = authData.user.id
    const session = authData.session

    // 关键修复：使用 .single() 获取单条数据
    const { data: userData, error: queryError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (queryError) {
      console.error('查询用户信息错误:', queryError)
      return NextResponse.json(
        { error: '查询失败：' + queryError.message }, // 透传真实错误
        { status: 500 }
      )
    }

    if (userData.status === 'pending') {
      return NextResponse.json(
        { error: '账号正在审核中，请等待管理员批准' },
        { status: 403 }
      )
    }

    if (userData.status === 'rejected') {
      return NextResponse.json(
        { error: '账号已被拒绝，请联系管理员' },
        { status: 403 }
      )
    }

    return NextResponse.json({
      message: '登录成功',
      session,
      user: userData
    })

  } catch (error) {
    console.error('登录错误:', error)
    return NextResponse.json(
      { error: '服务器异常：' + (error instanceof Error ? error.message : '未知错误') },
      { status: 500 }
    )
  }
}