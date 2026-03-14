"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FileUploader } from "@/components/file-uploader"

export default function NewReportPage() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [experimentType, setExperimentType] = useState("")
  const [tags, setTags] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [uploading, setUploading] = useState(false)

  const handleFilesChange = (newFiles: File[]) => {
    setFiles(newFiles)
  }

  const uploadFiles = async (): Promise<string[]> => {
    if (files.length === 0) return []

    setUploading(true)
    const urls: string[] = []

    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData
        })

        if (response.ok) {
          const data = await response.json()
          urls.push(data.url)
        }
      }
      return urls
    } catch (error) {
      console.error("上传文件失败:", error)
      throw error
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const userStr = localStorage.getItem("user")
    if (!userStr) {
      router.push("/login")
      return
    }

    const user = JSON.parse(userStr)

    try {
      // 先上传文件
      let fileUrls: string[] = []
      if (files.length > 0) {
        fileUrls = await uploadFiles()
      }

      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          user_id: user.id,
          experiment_type: experimentType,
          tags,
          attachments: fileUrls
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "提交失败")
      }

      router.push("/dashboard/reports")
    } catch (err) {
      setError(err instanceof Error ? err.message : "提交失败")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">提交实验报告</h2>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>报告信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">报告标题 *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如: Sepsis 相关实验进展"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experimentType">实验类型</Label>
              <Input
                id="experimentType"
                value={experimentType}
                onChange={(e) => setExperimentType(e.target.value)}
                placeholder="例如: 动物实验 / 细胞实验 / 临床分析"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">标签</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="用逗号分隔，例如: AKI, Panoptosis, MSC-EVs"
              />
            </div>

            <div className="space-y-2">
              <Label>附件上传</Label>
              <FileUploader onFilesChange={handleFilesChange} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">报告内容 *</Label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请详细描述实验内容、结果和结论..."
                className="w-full min-h-[300px] p-3 border border-slate-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                required
              />
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                取消
              </Button>
              <Button type="submit" disabled={isLoading || uploading}>
                {isLoading ? "提交中..." : uploading ? "上传文件中..." : "提交报告"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
