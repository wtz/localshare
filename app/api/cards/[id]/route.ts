import { NextResponse } from 'next/server'
import { deleteCard } from '@/lib/storage'
import { deleteFile } from '@/lib/fileStorage'
import { getCard } from '@/lib/storage'

export async function DELETE(
  request: Request,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  context: any
) {
  const { params } = context as { params: { id: string } };
  const id = params.id;
  try {
    const card = getCard(id)

    if (card && card.filePath && card.fileName) {
      await deleteFile(card.fileName)
    }

    deleteCard(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(`Delete card ${params.id} error:`, error)
    return NextResponse.json(
      { success: false, message: `Delete card ${params.id} failed` },
      { status: 500 }
    )
  }
}
