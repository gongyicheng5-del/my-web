import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: '请提供邮箱和密码' },
        { status: 400 }
      )
    }

    // 查询用户
    const { data: users, error: queryError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .limit(1)

    if (queryError) {
      return NextResponse.json(
        { error: '查询失败' },
        { status: 500 }
      )
    }

    if (!users || users.length === 0) {
      return NextResponse.json(
        { error: '账号或密码错误' },
        { status: 401 }
      )
    }

    const user = users[0]

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password_hash)

    if (!isValidPassword) {
      return NextResponse.json(
        { error: '账号或密码错误' },
        { status: 401 }
      )
    }

    // 检查用户状态
    if (user.status === 'pending') {
      return NextResponse.json(
        { error: '账号正在审核中，请等待管理员批准' },
        { status: 403 }
      )
    }

    if (user.status === 'rejected') {
      return NextResponse.json(
        { error: '账号已被拒绝，请联系管理员' },
        { status: 403 }
      )
    }

    // 登录成功，返回用户信息（不包含密码）
    const { password_hash, ...userInfo } = user

    return NextResponse.json({
      message: '登录成功',
      user: userInfo
    })
  } catch (error) {
    console.error('登录错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
