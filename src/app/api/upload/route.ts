import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: '没有文件' },
        { status: 400 }
      )
    }

    // 生成唯一文件名
    const timestamp = Date.now()
    const randomStr = Math.random().toString(36).substring(2, 8)
    const ext = file.name.split('.').pop()
    const fileName = `${timestamp}-${randomStr}.${ext}`

    // 将文件转换为 ArrayBuffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = new Uint8Array(arrayBuffer)

    // 上传到 Supabase Storage
    const { data, error } = await supabase.storage
      .from('reports')
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false
      })

    if (error) {
      console.error('上传错误:', error)
      return NextResponse.json(
        { error: '上传失败' },
        { status: 500 }
      )
    }

    // 获取公开 URL
    const { data: urlData } = supabase.storage
      .from('reports')
      .getPublicUrl(fileName)

    return NextResponse.json({
      message: '上传成功',
      url: urlData.publicUrl
    })
  } catch (error) {
    console.error('上传错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
