"use client"

import { useState, useEffect, useCallback } from 'react'
import { Card } from '@/components/Card'
import { TextInput } from '@/components/TextInput'
import { SerializedCard } from '@/lib/storage'


export interface FileInfo {
  fileName: string;
  fileType: string;
  objectName: string;
  filePath: string;
  fileSize: number;
}

export default function Home() {
  const [cards, setCards] = useState<SerializedCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/cards')
      if (!response.ok) {
        throw new Error('Failed to fetch cards')
      }
      const data = await response.json()
      setCards(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCards()
  }, [fetchCards])

  const handleSubmit = async (content: string, type: string, fileInfo?: { fileName: string; fileType: string; objectName: string; filePath: string; fileSize: number }) => {
    try {
      const body = fileInfo ? { content, type, fileName: fileInfo.fileName, fileType: fileInfo.fileType, filePath: fileInfo.filePath, fileSize: fileInfo.fileSize } : { content, type };
      const response = await fetch('/api/cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        throw new Error('Failed to add card');
      }
      await fetchCards(); // Re-fetch cards to update the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    }
  };

  const handleDeleteCard = async (id: string) => {
    try {
      const response = await fetch(`/api/cards/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Failed to delete card')
      }
      await fetchCards() // Re-fetch cards to update the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred')
    }
  }

  const handleDeleteAllCards = async () => {
    try {
      const response = await fetch('/api/cards', {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Failed to delete all cards')
      }
      await fetchCards() // Re-fetch cards to update the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred')
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (error) {
    return <div>Error: {error}</div>
  }

  return (
    <main className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">IntraPaste</h1>
      <TextInput onSubmit={handleSubmit} />
      <div className="mt-4">
        <button
          onClick={handleDeleteAllCards}
          className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          Delete All
        </button>
      </div>
      <div className="mt-4 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.id} card={card} onDelete={handleDeleteCard} />
        ))}
      </div>
    </main>
  )
}
