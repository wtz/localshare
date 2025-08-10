'use client'

import { useState, useRef, useEffect } from 'react'
import { FileInfo } from '@/app/page'
import { checkFileSize, validateFileType } from '@/lib/uploadLimit'
import { PaperAirplaneIcon, PaperClipIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { Button } from '@headlessui/react'

interface TextInputProps {
  onSubmit: (content: string, type: string, fileInfo?: FileInfo) => void
}

export function TextInput({ onSubmit }: TextInputProps) {
  const [content, setContent] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const uploadEnabled = true
  const [placeholder, setPlaceholder] = useState('输入要分享的内容...')
  

  const adjustHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
    }
  }

  useEffect(() => {
    adjustHeight()
  }, [content])

  useEffect(() => {
    const checkMobile = () => {
      
      if (window.innerWidth < 768) {
        setPlaceholder('输入内容...')
      } else {
        setPlaceholder('输入要分享的内容...')
      }
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleFileUpload = async (file: File) => {
    const sizeCheck = checkFileSize(file.size)
    if (!sizeCheck.allowed) {
      alert(sizeCheck.message)
      return
    }

    const typeCheck = validateFileType(file.type, file.name)
    if (!typeCheck.allowed) {
      alert(typeCheck.message)
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || '上传失败')
      }

      const { fileName, fileType, filePath, fileSize, originalName } = await res.json()

      onSubmit('', fileType || 'file', {
        fileName: originalName,
        fileType: file.type,
        objectName: fileName,
        filePath: filePath,
        fileSize: fileSize,
      })
    } catch (error) {
      console.error('Upload error:', error)
      alert(error instanceof Error ? error.message : '上传失败')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Form submitted with content:', content);
    if (content.trim()) {
      console.log('Calling onSubmit with:', content, 'text');
      onSubmit(content, 'text')
      setContent('')
    } else {
      console.log('Content is empty, not submitting');
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      setIsUploading(true)
      try {
        await handleFileUpload(files[0])
      } finally {
        setIsUploading(false)
      }
    }
  }

  return (
    <form 
      onSubmit={handleSubmit}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex gap-2 items-end relative ${isDragging ? 'bg-blue-50 dark:bg-blue-900/20 rounded-lg' : ''}`}
    >
      {isDragging && (
        <div 
          className="absolute inset-0 flex items-center justify-center rounded-lg border-2 border-dashed border-blue-500 bg-blue-50 dark:bg-blue-900/20 z-10"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="text-center">
            <PaperClipIcon className="h-8 w-8 mx-auto text-blue-500 mb-2" />
            <span className="text-blue-500">拖拽文件到这里上传</span>
          </div>
        </div>
      )}
      
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onInput={adjustHeight}
        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none min-h-[44px] max-h-[200px] overflow-y-auto"
        placeholder={placeholder}
        rows={1}
      />
      <input
        ref={fileInputRef}
        type="file"
        onChange={async (e) => {
          if (e.target.files?.[0]) {
            setIsUploading(true)
            try {
              await handleFileUpload(e.target.files[0])
            } finally {
              setIsUploading(false)
            }
          }
        }}
        className="hidden"
        disabled={isUploading}
        accept="image/*,.zip,.rar,.7z,.tar,.gz,.bz2,.xz"
      />
      {uploadEnabled && (
        <Button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="h-11 w-16 flex items-center justify-center bg-green-500 text-white rounded-lg data-[hover]:bg-green-600 data-[disabled]:bg-gray-400 flex-shrink-0 relative"
          title={isUploading ? '上传中...' : '上传文件'}
        >
          {isUploading ? (
            <ArrowPathIcon className="h-5 w-5 animate-spin" />
          ) : (
            <PaperClipIcon className="h-5 w-5" />
          )}
        </Button>
      )}
      <Button
        type="submit"
        className="h-11 w-16 flex items-center justify-center bg-blue-500 text-white rounded-lg data-[hover]:bg-blue-600 data-[focus]:ring-2 data-[focus]:ring-blue-500 flex-shrink-0"
        title="发送"
      >
        <PaperAirplaneIcon className="h-5 w-5" />
      </Button>
    </form>
  )
}