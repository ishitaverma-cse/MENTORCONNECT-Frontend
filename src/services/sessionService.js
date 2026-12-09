import { supabase } from '../lib/supabase'

const API_URL = import.meta.env.VITE_BACKEND_URL

const getAuthHeaders = async () => {
    const { data: { session }, error } =
        await supabase.auth.getSession()

    if (error || !session?.access_token) {
        throw new Error('Please log in to continue.')
    }

    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
    }
}

const handleResponse = async (response) => {
    const result = await response.json()

    if (!response.ok) {
        throw new Error(
            result.message || 'Something went wrong. Please try again.'
        )
    }

    return result
}

// Fetch sessions belonging to the logged-in user
export const getMySessions = async () => {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/sessions/my`, {
        method: 'GET',
        headers,
    })

    return handleResponse(response)
}

// Create a session (Mentors only)
export const createSession = async (sessionData) => {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/sessions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(sessionData),
    })

    return handleResponse(response)
}

// Join a session (Students only)
export const joinSession = async (sessionCode) => {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/sessions/join`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ sessionCode }),
    })

    return handleResponse(response)
}

// Start a session (Mentors only)
export const startSession = async (sessionId) => {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/sessions/start`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ sessionId }),
    })

    return handleResponse(response)
}

// End a session (Mentors only)
export const endSession = async (sessionId) => {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/sessions/end`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ sessionId }),
    })

    return handleResponse(response)
}
