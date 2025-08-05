import api from "../lib/api"
import { saveToken, clearToken } from "../lib/auth"
import { useUser } from "@/context/UserContext"

export function useAuth() {
  const { setUser } = useUser()

  const login = async (username, password) => {
    try {
      const res = await api.post("login/", { username, password })

      saveToken(res.data.token)
      setUser(res.data.user)

      return { user: res.data.user }
    } catch (err) {
      return null
    }
  }

  const logout = () => {
    clearToken()
    setUser(null)
  }

  return { login, logout }
}
