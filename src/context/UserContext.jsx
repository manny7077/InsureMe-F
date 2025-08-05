import { createContext, useContext, useState, useEffect } from "react"

const UserContext = createContext({
  user: null,
  setUser: () => {},
  loading: true,
})

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user")
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
      }
    } catch (error) {
      console.error("Error parsing user from localStorage:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user))
    } else {
      localStorage.removeItem("user")
    }
  }, [user])

  return <UserContext.Provider value={{ user, setUser, loading }}>{children}</UserContext.Provider>
}

export const useUser = () => {
  return useContext(UserContext)
}
