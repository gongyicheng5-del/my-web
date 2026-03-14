"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, FileText, Clock, CheckCircle, XCircle } from "lucide-react"

interface Report {
  id: string
  title: string
  content: string
  status: string
  experiment_type: string
  tags: string
  score: number | null
  feedback: string | null
  created_at: string
  updated_at: string
}

interface User {
  id: string
  name: string
  email: string
  role: string
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [filter, setFilter] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  useEffect(() => {
    if (user) {
      fetchReports()
    }
  }, [user, filter])

  const fetchReports = async () => {
    if (!user) return

    setIsLoading(true)
    try {
      let url = `/api/reports?user_id=${user.id}`
      if (filter !== "all") {
        url += `&status=${filter}`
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            待审核
          </span>
        )
      case "approved":
        return (
          <span className="flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            已通过
          </span>
        )
      case "rejected":
        return (
          <span className="flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            需修改
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">我的报告</h2>
        <Link href="/dashboard/reports/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            提交报告
          </Button>
        </Link>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
        >
          全部
        </Button>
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
      </div>

      {/* 报告列表 */}
      {isLoading ? (
        <div className="text-center py-8">加载中...</div>
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 mb-4">暂无报告</p>
            <Link href="/dashboard/reports/new">
              <Button>提交第一份报告</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                  {getStatusBadge(report.status)}
                </div>
                {report.experiment_type && (
                  <p className="text-sm text-slate-500">
                    实验类型: {report.experiment_type}
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 line-clamp-2 mb-4">
                  {report.content.substring(0, 200)}...
                </p>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-slate-500">
                    提交时间: {new Date(report.created_at).toLocaleDateString("zh-CN")}
                  </p>
                  {report.score !== null && (
                    <span className="text-sm font-medium">
                      评分: {report.score}分
                    </span>
                  )}
                </div>
                {report.feedback && (
                  <div className="mt-3 p-3 bg-slate-50 rounded-md">
                    <p className="text-sm font-medium">导师反馈:</p>
                    <p className="text-sm text-slate-600">{report.feedback}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
