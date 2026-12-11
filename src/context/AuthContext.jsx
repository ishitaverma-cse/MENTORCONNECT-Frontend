import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'

import { supabase } from '../lib/supabase'
import { logout } from '../services/authService'
import { createSocketConnection } from '../lib/socket'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [socket, setSocket] = useState(null)

  const socketRef = useRef(null)
  const connectingRef = useRef(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    let mounted = true
    mountedRef.current = true

    const disconnectSocket = () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }

      setSocket(null)
    }

    const connectSocket = async (userId) => {
      if (socketRef.current?.connected || connectingRef.current) {
        return
      }

      connectingRef.current = true

      try {
        const socket = await createSocketConnection()

        if (!mounted || !mountedRef.current) {
          socket.disconnect()
          return
        }

        const { data: { session } } =
          await supabase.auth.getSession()

        if (!session || session.user.id !== userId) {
          socket.disconnect()
          return
        }

        socketRef.current = socket
        setSocket(socket)

        socket.on('connect', () => {
          console.log('Socket connected:', socket.id)
        })

        socket.on('connect_error', (error) => {
          console.error('Socket connection failed:', error.message)
        })

      } catch (error) {
        console.error('Socket initialization failed:', error.message)
      } finally {
        connectingRef.current = false
      }
    }

    const fetchProfile = async (userId) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (!mounted) return

      if (error) {
        console.error('Profile fetch failed:', error.message)
        setProfile(null)
        return
      }

      setProfile(data)
    }

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        console.error('Session initialization failed:', error.message)
        setLoading(false)
        return
      }

      const currentUser = data.session?.user ?? null
      setUser(currentUser)

      if (currentUser) {
        await fetchProfile(currentUser.id)
      }

      if (mounted) setLoading(false)
    }

    initializeAuth()

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        setUser(session?.user ?? null)

        if (event === 'SIGNED_OUT' || !session?.user) {
          disconnectSocket()
          setProfile(null)
          return
        }

        if (event === 'TOKEN_REFRESHED' && socketRef.current) {
          socketRef.current.auth = {
            accessToken: session.access_token,
          }
        }

        if (
          event === 'INITIAL_SESSION' ||
          event === 'SIGNED_IN' ||
          event === 'TOKEN_REFRESHED'
        ) {
          setTimeout(() => {
            if (mounted) {
              fetchProfile(session.user.id)
              connectSocket(session.user.id)
            }
          }, 0)
        }
      })

    return () => {
      mounted = false
      mountedRef.current = false
      disconnectSocket()
      subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    if (socketRef.current) {
      socketRef.current.disconnect()
      socketRef.current = null
    }

    await logout()
    setUser(null)
    setProfile(null)
  }

  const value = {
    user,
    profile,
    role: profile?.role ?? null,
    loading,
    socket,
    logout: handleLogout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
