"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FileText, Check, X, Send, Paperclip } from "lucide-react"

interface Report {
  id: string
  title: string
  content: string
  status: string
  experiment_type: string
  tags: string
  user_id: string
  score: number | null
  feedback: string | null
  attachments: string[] | null
  users?: {
    name: string
    email: string
  }
  created_at: string
}

export default function AdminReviewsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<string>("pending")
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [score, setScore] = useState("")
  const [feedback, setFeedback] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchReports()
  }, [filter])

  const fetchReports = async () => {
    setIsLoading(true)
    try {
      let url = "/api/reports"
      if (filter !== "all") {
        url += `?status=${filter}`
      }
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setReports(data.reports || [])
      }
    } catch (error) {
      console.error("获取报告失败:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!selectedReport) return
    await submitReview("approved")
  }

  const handleReject = async () => {
    if (!selectedReport) return
    await submitReview("rejected")
  }

  const submitReview = async (status: string) => {
    if (!selectedReport) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/reviews/${selectedReport.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          score: score ? parseInt(score) : null,
          feedback
        })
      })

      if (response.ok) {
        setSelectedReport(null)
        setScore("")
        setFeedback("")
        fetchReports()
      }
    } catch (error) {
      console.error("提交审核失败:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">审核管理</h2>

      {/* 筛选 */}
      <div className="flex gap-2">
        <Button
          variant={filter === "pending" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("pending")}
        >
          待审核
        </Button>
        <Button
          variant={filter === "approved" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("approved")}
        >
          已通过
        </Button>
        <Button
          variant={filter === "rejected" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("rejected")}
        >
          需修改
        </Button>
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
        >
          全部
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 报告列表 */}
        <div>
          {isLoading ? (
            <div className="text-center py-8">加载中...</div>
          ) : reports.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <p className="text-slate-500">暂无报告</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <Card
                  key={report.id}
                  className={`cursor-pointer hover:shadow-md transition-shadow ${
                    selectedReport?.id === report.id ? "ring-2 ring-blue-500" : ""
                  }`}
                  onClick={() => setSelectedReport(report)}
                >
                  <CardContent className="py-4">
                    <p className="font-medium">{report.title}</p>
                    <p className="text-sm text-slate-500">
                      提交者: {report.users?.name || "未知"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(report.created_at).toLocaleDateString("zh-CN")}
                    </p>
                    {report.status !== "pending" && (
                      <p className="text-xs mt-2">
                        评分: {report.score || "-"} 分
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* 审核面板 */}
        <div>
          {selectedReport ? (
            <Card>
              <CardHeader>
                <CardTitle>{selectedReport.title}</CardTitle>
                <p className="text-sm text-slate-500">
                  提交者: {selectedReport.users?.name} ({selectedReport.users?.email})
                </p>
                {selectedReport.experiment_type && (
                  <p className="text-sm text-slate-500">
                    实验类型: {selectedReport.experiment_type}
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>报告内容</Label>
                  <div className="mt-2 p-4 bg-slate-50 rounded-md max-h-60 overflow-y-auto">
                    <p className="text-sm whitespace-pre-wrap">{selectedReport.content}</p>
                  </div>
                </div>

                {/* 附件显示 */}
                {selectedReport.attachments && selectedReport.attachments.length > 0 && (
                  <div>
                    <Label>附件</Label>
                    <div className="mt-2 space-y-2">
                      {selectedReport.attachments.map((url, index) => {
                        const fileName = url.split('/').pop() || `附件${index + 1}`
                        return (
                          <a
                            key={index}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-3 bg-slate-50 rounded-md hover:bg-slate-100 transition-colors"
                          >
                            <Paperclip className="w-4 h-4 text-slate-500" />
                            <span className="text-sm text-blue-600 hover:underline">
                              {fileName}
                            </span>
                          </a>
                        )
                      })}
                    </div>
                  </div>
                )}

                {selectedReport.status === "pending" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="score">评分 (0-100)</Label>
                      <Input
                        id="score"
                        type="number"
                        min="0"
                        max="100"
                        value={score}
                        onChange={(e) => setScore(e.target.value)}
                        placeholder="输入评分"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="feedback">反馈意见</Label>
                      <textarea
                        id="feedback"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="请输入对报告的评价和建议..."
                        className="w-full min-h-[100px] p-3 border border-slate-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                      />
                    </div>
                    <div className="flex gap-4">
                      <Button
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={handleApprove}
                        disabled={isSubmitting}
                      >
                        <Check className="w-4 h-4 mr-2" />
                        通过
                      </Button>
                      <Button
                        className="flex-1 bg-red-600 hover:bg-red-700"
                        onClick={handleReject}
                        disabled={isSubmitting}
                      >
                        <X className="w-4 h-4 mr-2" />
                        需修改
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 bg-slate-50 rounded-md">
                      <p className="text-sm font-medium">评分: {selectedReport.score || "-"} 分</p>
                    </div>
                    {selectedReport.feedback && (
                      <div className="p-3 bg-slate-50 rounded-md">
                        <p className="text-sm font-medium">反馈:</p>
                        <p className="text-sm text-slate-600">{selectedReport.feedback}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-slate-500">
                <Send className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <p>请选择一份报告进行审核</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
