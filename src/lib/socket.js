import { io } from 'socket.io-client'
import { supabase } from './supabase'

const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

export const createSocketConnection = async () => {
  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    throw error
  }

  if (!session?.access_token) {
    throw new Error('Please log in before connecting.')
  }

  const socket = io(SOCKET_URL, {
    auth: {
      accessToken: session.access_token,
    },
    autoConnect: false,
  })

  socket.connect()

  return socket
}
