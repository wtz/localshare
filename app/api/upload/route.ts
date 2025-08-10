import { NextRequest, NextResponse } from 'next/server'
import { checkUploadLimit, checkFileSize, validateFileType } from '@/lib/uploadLimit'
import { saveFile, generateFileName } from '@/lib/fileStorage'

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    
    // 检查上传限制
    const limitCheck = checkUploadLimit(ip)
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { success: false, message: limitCheck.message },
        { status: 429 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No file provided' },
        { status: 400 }
      )
    }

    // 检查文件大小
    const sizeCheck = checkFileSize(file.size)
    if (!sizeCheck.allowed) {
      return NextResponse.json(
        { success: false, message: sizeCheck.message },
        { status: 400 }
      )
    }

    // 检查文件类型
    const typeCheck = validateFileType(file.type, file.name)
    if (!typeCheck.allowed) {
      return NextResponse.json(
        { success: false, message: typeCheck.message },
        { status: 400 }
      )
    }

    // 保存文件
    const buffer = Buffer.from(await file.arrayBuffer())
    const fileName = generateFileName(file.name)
    const filePath = await saveFile(buffer, fileName)

    return NextResponse.json({
      success: true,
      fileName: fileName,
      fileType: typeCheck.fileType,
      filePath: filePath,
      fileSize: file.size,
      originalName: file.name
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { success: false, message: 'Upload failed' },
      { status: 500 }
    )
  }
}