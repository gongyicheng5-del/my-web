import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: '请填写所有必填字段' },
        { status: 400 }
      )
    }

    // 检查邮箱是否已注册
    const { data: existingUsers, error: checkError } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .limit(1)

    if (checkError) {
      return NextResponse.json(
        { error: '查询失败' },
        { status: 500 }
      )
    }

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json(
        { error: '该邮箱已被注册' },
        { status: 400 }
      )
    }

    // 加密密码
    const password_hash = await bcrypt.hash(password, 10)

    // 创建用户（新用户默认角色为 member，状态为 pending）
    const { data, error: insertError } = await supabase
      .from('users')
      .insert({
        name,
        email,
        password_hash,
        role: 'member',
        status: 'pending',
        created_at: new Date().toISOString()
      })
      .select()

    if (insertError) {
      console.error('注册错误:', insertError)
      return NextResponse.json(
        { error: '注册失败，请稍后重试' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: '注册成功，请等待管理员审核'
    }, { status: 201 })
  } catch (error) {
    console.error('注册错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
