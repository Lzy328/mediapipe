export interface LoginParams {
  username: string
  password: string
}

export interface RegisterParams {
  username: string
  password: string
  email?: string
}

export interface UserInfo {
  id: number
  username: string
  avatar: string
  email: string
  createdAt: string
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}
