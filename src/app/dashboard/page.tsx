"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Plus, Clock, CheckCircle, XCircle } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface Report {
  id: string
  title: string
  status: string
  created_at: string
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0
  })

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      fetchReports(userData.id)
    }
  }, [])

  const fetchReports = async (userId: string) => {
    try {
      const response = await fetch(`/api/reports?user_id=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setReports(data.reports || [])

        // 计算统计
        const pending = data.reports?.filter((r: Report) => r.status === "pending").length || 0
        const approved = data.reports?.filter((r: Report) => r.status === "approved").length || 0
        const rejected = data.reports?.filter((r: Report) => r.status === "rejected").length || 0
        setStats({
          pending,
          approved,
          rejected,
          total: data.reports?.length || 0
        })
      }
    } catch (error) {
      console.error("获取报告失败:", error)
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">欢迎回来，{user.name}</h2>
        <Link href="/dashboard/reports/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            提交报告
          </Button>
        </Link>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">总报告数</CardTitle>
            <FileText className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">待审核</CardTitle>
            <Clock className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">已通过</CardTitle>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">需修改</CardTitle>
            <XCircle className="w-4 h-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* 最近报告 */}
      <Card>
        <CardHeader>
          <CardTitle>最近报告</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-slate-500 text-center py-8">暂无报告</p>
          ) : (
            <div className="space-y-4">
              {reports.slice(0, 5).map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{report.title}</p>
                    <p className="text-sm text-slate-500">
                      {new Date(report.created_at).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      report.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : report.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {report.status === "pending"
                      ? "待审核"
                      : report.status === "approved"
                      ? "已通过"
                      : "需修改"}
                  </span>
                </div>
              ))}
            </div>
          )}
          {reports.length > 5 && (
            <div className="mt-4 text-center">
              <Link href="/dashboard/reports">
                <Button variant="outline">查看全部</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
