"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Check, X, UserCheck, UserX } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
  status: string
  created_at: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<string>("all")

  useEffect(() => {
    fetchUsers()
  }, [filter])

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/users")
      if (response.ok) {
        const data = await response.json()
        let filteredUsers = data.users || []
        if (filter !== "all") {
          filteredUsers = filteredUsers.filter((u: User) => u.status === filter)
        }
        setUsers(filteredUsers)
      }
    } catch (error) {
      console.error("获取用户失败:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApprove = async (userId: string) => {
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, status: "active" })
      })
      if (response.ok) {
        fetchUsers()
      }
    } catch (error) {
      console.error("审核用户失败:", error)
    }
  }

  const handleReject = async (userId: string) => {
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, status: "rejected" })
      })
      if (response.ok) {
        fetchUsers()
      }
    } catch (error) {
      console.error("拒绝用户失败:", error)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
            待审核
          </span>
        )
      case "active":
        return (
          <span className="flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
            已激活
          </span>
        )
      case "rejected":
        return (
          <span className="flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
            已拒绝
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">用户管理</h2>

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
          variant={filter === "active" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("active")}
        >
          已激活
        </Button>
        <Button
          variant={filter === "rejected" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("rejected")}
        >
          已拒绝
        </Button>
      </div>

      {/* 用户列表 */}
      {isLoading ? (
        <div className="text-center py-8">加载中...</div>
      ) : users.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">暂无用户</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {users.map((user) => (
            <Card key={user.id}>
              <CardContent className="py-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      注册时间: {new Date(user.created_at).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 rounded text-xs ${
                      user.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-slate-100 text-slate-800"
                    }`}>
                      {user.role === "admin" ? "管理员" : "组员"}
                    </span>
                    {getStatusBadge(user.status)}
                    {user.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 border-green-600 hover:bg-green-50"
                          onClick={() => handleApprove(user.id)}
                        >
                          <Check className="w-4 h-4 mr-1" />
                          通过
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-600 hover:bg-red-50"
                          onClick={() => handleReject(user.id)}
                        >
                          <X className="w-4 h-4 mr-1" />
                          拒绝
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
