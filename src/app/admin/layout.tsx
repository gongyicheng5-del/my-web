"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, FileText, LogOut, Home } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      // 检查是否为管理员
      if (userData.role !== "admin") {
        router.push("/dashboard")
        return
      }
      setUser(userData)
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

  if (!user || user.role !== "admin") {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-slate-900">
                管理后台
              </h1>
              <nav className="flex space-x-4">
                <Link href="/dashboard" className="flex items-center text-sm text-slate-600 hover:text-slate-900">
                  <Home className="w-4 h-4 mr-1" />
                  首页
                </Link>
                <Link href="/admin/users" className="flex items-center text-sm text-slate-600 hover:text-slate-900">
                  <Users className="w-4 h-4 mr-1" />
                  用户管理
                </Link>
                <Link href="/admin/reviews" className="flex items-center text-sm text-slate-600 hover:text-slate-900">
                  <FileText className="w-4 h-4 mr-1" />
                  审核管理
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">{user.name}</span>
              <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded">
                管理员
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
