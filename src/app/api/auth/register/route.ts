import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: '请填写所有必填字段' },
        { status: 400 }
      )
    }

    // 使用 Supabase Auth 创建用户
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name
        }
      }
    })

    if (authError) {
      // 处理用户已存在的错误
      if (authError.message.includes('already been registered')) {
        return NextResponse.json(
          { error: '该邮箱已被注册' },
          { status: 400 }
        )
      }
      console.error('Auth 注册错误:', authError)
      return NextResponse.json(
        { error: authError.message || '注册失败' },
        { status: 500 }
      )
    }

    // 获取 Auth 用户的 ID
    const userId = authData.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: '创建用户失败' },
        { status: 500 }
      )
    }

    // 在 users 表中创建业务数据记录
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: userId,  // 使用 Auth 用户的 ID
        name,
        email,
        role: 'member',
        status: 'pending',
        created_at: new Date().toISOString()
      })
      .select()

    if (insertError) {
      console.error('插入用户数据错误:', insertError)
      // 即使 Auth 用户创建成功，如果业务数据插入失败，也返回错误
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
