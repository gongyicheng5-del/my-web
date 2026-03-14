"use client"

import { useState, useCallback } from "react"
import { Upload, File, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FileUploaderProps {
  onFilesChange: (files: File[]) => void
  acceptedTypes?: string[]
  maxSize?: number // MB
}

export function FileUploader({
  onFilesChange,
  acceptedTypes = [".doc", ".docx", ".pdf", ".md", ".txt"],
  maxSize = 10
}: FileUploaderProps) {
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState("")

  const validateFile = (file: File): string | null => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase()
    if (!acceptedTypes.includes(ext)) {
      return `不支持的文件类型: ${ext}`
    }
    if (file.size > maxSize * 1024 * 1024) {
      return `文件大小不能超过 ${maxSize}MB`
    }
    return null
  }

  const handleFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles) return

    setError("")
    const validFiles: File[] = []

    Array.from(newFiles).forEach((file) => {
      const err = validateFile(file)
      if (err) {
        setError(err)
      } else {
        validFiles.push(file)
      }
    })

    if (validFiles.length > 0) {
      const updated = [...files, ...validFiles]
      setFiles(updated)
      onFilesChange(updated)
    }
  }, [files, onFilesChange])

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index)
    setFiles(updated)
    onFilesChange(updated)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 hover:border-slate-400"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Upload className="w-10 h-10 mx-auto text-slate-400 mb-4" />
        <p className="text-slate-600 mb-2">
          拖拽文件到此处，或点击选择
        </p>
        <p className="text-xs text-slate-400">
          支持: {acceptedTypes.join(", ")}，最大 {maxSize}MB
        </p>
        <input
          type="file"
          multiple
          accept={acceptedTypes.join(",")}
          className="hidden"
          id="file-upload"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <label
          htmlFor="file-upload"
          className="inline-block mt-4"
        >
          <Button variant="outline" type="button" className="cursor-pointer">
            选择文件
          </Button>
        </label>
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">已选择 {files.length} 个文件:</p>
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <File className="w-5 h-5 text-slate-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-slate-400">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="p-1 hover:bg-slate-200 rounded"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
