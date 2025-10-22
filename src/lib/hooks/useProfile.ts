import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export interface Profile {
  id: string
  user_id: string
  name: string | null
  title: string | null
  skills: string[] | null
  location: string | null
  target_salary: number | null
  resume_text: string | null
  created_at: string
}

export interface ProfileUpdateData {
  name?: string
  title?: string
  skills?: string[]
  location?: string
  target_salary?: number
  resume_text?: string
}

export interface ParsedResumeData {
  extractedInfo: {
    name?: string
    email?: string
    phone?: string
    skills: string[]
    experience: Array<{
      title?: string
      company?: string
      duration?: string
    }>
    education: Array<{
      degree?: string
      institution?: string
      year?: string
    }>
    summary?: string
  }
  wordCount: number
  confidence: number
  autoUpdatedFields: {
    name?: string | null
    skillsAdded: number
  }
}

export function useProfile() {
  const { data: session } = useSession()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = async () => {
    if (!session?.user?.id) {
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/profile')
      
      if (!response.ok) {
        throw new Error('Failed to fetch profile')
      }

      const data = await response.json()
      setProfile(data.profile)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updateData: ProfileUpdateData) => {
    if (!session?.user?.id) {
      throw new Error('Not authenticated')
    }

    setLoading(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update profile')
      }

      const data = await response.json()
      setProfile(data.profile)
      setError(null)
      return data.profile
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const uploadResume = async (file: File): Promise<{
    message: string
    resumeText: string
    parsedData?: ParsedResumeData
    profile: Profile
  }> => {
    if (!session?.user?.id) {
      throw new Error('Not authenticated')
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('resume', file)

      const response = await fetch('/api/profile/upload-resume', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to upload resume')
      }

      const data = await response.json()
      setProfile(data.profile)
      setError(null)
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [session?.user?.id])

  return {
    profile,
    loading,
    error,
    updateProfile,
    uploadResume,
    refetch: fetchProfile,
  }
} 