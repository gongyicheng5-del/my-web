"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Users, LogOut, Home } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // 从 localStorage 获取用户信息
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    } else {
      router.push("/login")
    }
    setIsLoading(false)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>加载中...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const isAdmin = user.role === "admin"

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-slate-900">
                智慧科研管理平台
              </h1>
              <nav className="flex space-x-4">
                <Link href="/dashboard" className="flex items-center text-sm text-slate-600 hover:text-slate-900">
                  <Home className="w-4 h-4 mr-1" />
                  首页
                </Link>
                <Link href="/dashboard/reports" className="flex items-center text-sm text-slate-600 hover:text-slate-900">
                  <FileText className="w-4 h-4 mr-1" />
                  我的报告
                </Link>
                {isAdmin && (
                  <Link href="/admin/users" className="flex items-center text-sm text-slate-600 hover:text-slate-900">
                    <Users className="w-4 h-4 mr-1" />
                    用户管理
                  </Link>
                )}
                {isAdmin && (
                  <Link href="/admin/reviews" className="flex items-center text-sm text-slate-600 hover:text-slate-900">
                    <FileText className="w-4 h-4 mr-1" />
                    审核管理
                  </Link>
                )}
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">{user.name}</span>
              <span className="text-xs px-2 py-1 bg-slate-100 rounded text-slate-600">
                {isAdmin ? "管理员" : "组员"}
              </span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-1" />
                退出
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
