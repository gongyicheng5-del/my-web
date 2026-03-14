import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const user_id = searchParams.get('user_id')
    const status = searchParams.get('status')

    let query = supabase
      .from('reports')
      .select('*, users(name, email)')
      .order('created_at', { ascending: false })

    if (user_id) {
      query = query.eq('user_id', user_id)
    }

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json(
        { error: '查询失败' },
        { status: 500 }
      )
    }

    return NextResponse.json({ reports: data })
  } catch (error) {
    console.error('获取报告错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, content, user_id, experiment_type, tags, attachments } = await request.json()

    if (!title || !content || !user_id) {
      return NextResponse.json(
        { error: '请填写所有必填字段' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('reports')
      .insert({
        title,
        content,
        user_id,
        experiment_type: experiment_type || '',
        tags: tags || '',
        attachments: attachments || [],
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()

    if (error) {
      console.error('创建报告错误:', error)
      return NextResponse.json(
        { error: '创建失败' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: '提交成功',
      report: data[0]
    }, { status: 201 })
  } catch (error) {
    console.error('创建报告错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
