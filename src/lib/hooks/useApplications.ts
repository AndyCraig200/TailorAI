'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export interface Application {
  id: string
  user_id: string
  job_id: string | null
  status: string
  tailored_resume: string | null
  cover_letter: string | null
  notes: string | null
  applied_at: string | null
  created_at: string
  jobs?: {
    id: string
    title: string
    company: string | null
    location: string | null
    description: string | null
    requirements: string | null
    salary_min: number | null
    salary_max: number | null
    posted_date: string | null
  }
}

export interface ApplicationsResponse {
  applications: Application[]
  hasMore: boolean
}

export interface UseApplicationsOptions {
  status?: string
  page?: number
  limit?: number
  autoFetch?: boolean
}

export function useApplications(options: UseApplicationsOptions = {}) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const { data: session } = useSession()

  const {
    status = '',
    page = 1,
    limit = 10,
    autoFetch = true
  } = options

  const fetchApplications = async (resetApplications = false) => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      })

      if (status) params.append('status', status)

      const response = await fetch(`/api/applications?${params}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch applications')
      }

      const data: ApplicationsResponse = await response.json()

      if (resetApplications || page === 1) {
        setApplications(data.applications || [])
      } else {
        setApplications(prev => [...prev, ...(data.applications || [])])
      }

      setHasMore(data.hasMore || false)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Error fetching applications:', err)
    } finally {
      setLoading(false)
    }
  }

  const refetch = () => {
    fetchApplications(true)
  }

  useEffect(() => {
    if (autoFetch && session?.user) {
      fetchApplications(true)
    }
  }, [status, page, session?.user, autoFetch])

  return {
    applications,
    loading,
    error,
    hasMore,
    fetchApplications,
    refetch
  }
}

// Hook for managing individual applications
export function useApplicationActions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createApplication = async (
    jobId: string, 
    status: string, 
    tailoredResume?: string,
    coverLetter?: string,
    notes?: string
  ) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          status,
          tailoredResume,
          coverLetter,
          notes
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create application')
      }

      return await response.json()

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const updateApplicationStatus = async (
    applicationId: string,
    status: string,
    notes?: string
  ) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/applications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicationId,
          status,
          notes
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update application')
      }

      return await response.json()

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const deleteApplication = async (applicationId: string) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/applications?id=${applicationId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete application')
      }

      return await response.json()

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return {
    createApplication,
    updateApplicationStatus,
    deleteApplication,
    loading,
    error
  }
} 