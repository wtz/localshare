import { NextResponse } from 'next/server'

import { createCard, getCards, deleteCard } from '@/lib/storage'
import { deleteFile } from '@/lib/fileStorage'

export async function GET() {
  try {
    const cards = getCards()
    // 确保日期被序列化为字符串
    const serializedCards = cards.map(card => ({
      ...card,
      createdAt: typeof card.createdAt === 'string' ? card.createdAt : card.createdAt.toISOString(),
      expiresAt: typeof card.expiresAt === 'string' ? card.expiresAt : card.expiresAt.toISOString()
    }))
    return NextResponse.json(serializedCards)
  } catch (error) {
    console.error('Fetch cards error:', error)
    return NextResponse.json(
      { success: false, message: 'Get cards failed' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    console.log('POST /api/cards called');
    const body = await request.json();
    console.log('Request body:', body);
    
    const { content, type, fileName, fileType, filePath, fileSize } = body;
    
    if (!content && !filePath) {
      console.log('Validation failed: no content or filePath');
      return NextResponse.json(
        { success: false, message: 'Content cannot be empty' },
        { status: 400 }
      )
    }

    const card = createCard({
      content,
      type: type as 'text' | 'image' | 'file',
      fileName,
      fileSize: fileSize ? parseInt(fileSize) : undefined,
      fileType,
      filePath,
    })
    
    // 确保日期被序列化为字符串
    const serializedCard = {
      ...card,
      createdAt: typeof card.createdAt === 'string' ? card.createdAt : card.createdAt.toISOString(),
      expiresAt: typeof card.expiresAt === 'string' ? card.expiresAt : card.expiresAt.toISOString()
    }
    
    return NextResponse.json(serializedCard)
  } catch (error) {
    console.error('Create card error:', error)
    return NextResponse.json(
      { success: false, message: 'Create card failed' },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  try {
    // 获取所有卡片，删除关联的文件
    const cards = getCards()
    
    for (const card of cards) {
      if (card.filePath && card.fileName) {
        await deleteFile(card.fileName)
      }
      deleteCard(card.id)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete all cards error:', error)
    return NextResponse.json(
      { success: false, message: 'Delete all cards failed' },
      { status: 500 }
    )
  }
}