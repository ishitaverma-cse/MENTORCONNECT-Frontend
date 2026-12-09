import { supabase } from '../lib/supabase'

// Register a new user
export const signup = async ({ fullName, email, password, role }) => {
  if (!['student', 'mentor'].includes(role)) {
    throw new Error('Please select a valid role.')
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role,
      },
    },
  })

  if (error) throw error

  return data
}

// Login an existing user
export const login = async ({ email, password }) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error

  return data
}

// Logout the current user
export const logout = async () => {
  const { error } = await supabase.auth.signOut()

  if (error) throw error
}

// Get the current authenticated user
export const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser()

  if (error) throw error

  return data.user
}
