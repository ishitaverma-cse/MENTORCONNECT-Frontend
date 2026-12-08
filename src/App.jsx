import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function App() {
  const [status, setStatus] = useState('Checking connection...')

  useEffect(() => {
    async function checkConnection() {
      const { error } = await supabase.auth.getSession()

      if (error) {
        setStatus(`Connection failed: ${error.message}`)
      } else {
        setStatus('Supabase connected successfully!')
      }
    }

    checkConnection()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <h1 className="text-xl font-semibold">{status}</h1>
    </div>
  )
}

export default App
