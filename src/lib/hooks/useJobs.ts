'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export interface Job {
  id: string
  title: string
  company: string | null
  location: string | null
  description: string | null
  requirements: string | null
  salary_min: number | null
  salary_max: number | null
  source_url: string | null
  posted_date: string | null
  is_active: boolean
  created_at: string
  match_score?: number
}

export interface JobsResponse {
  jobs: Job[]
  hasMore: boolean
}

export interface UseJobsOptions {
  search?: string
  location?: string
  company?: string
  salaryMin?: number
  salaryMax?: number
  dateFrom?: string // YYYY-MM-DD format
  dateTo?: string // YYYY-MM-DD format
  skills?: string[] // Array of skills to search for
  sortBy?: 'posted_date' | 'salary_min' | 'salary_max' | 'title' | 'company' | 'created_at'
  sortOrder?: 'asc' | 'desc'
  page?: number
  limit?: number
  autoFetch?: boolean
}

export function useJobs(options: UseJobsOptions = {}) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const { data: session } = useSession()

  const {
    search = '',
    location = '',
    company = '',
    salaryMin,
    salaryMax,
    dateFrom,
    dateTo,
    skills = [],
    sortBy = 'posted_date',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
    autoFetch = true
  } = options

  const fetchJobs = async (resetJobs = false) => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sortBy: sortBy,
        sortOrder: sortOrder
      })

      if (search) params.append('search', search)
      if (location && location !== 'all') params.append('location', location)
      if (company && company !== 'all') params.append('company', company)
      if (salaryMin !== undefined) params.append('salaryMin', salaryMin.toString())
      if (salaryMax !== undefined) params.append('salaryMax', salaryMax.toString())
      if (dateFrom) params.append('dateFrom', dateFrom)
      if (dateTo) params.append('dateTo', dateTo)
      if (skills.length > 0) params.append('skills', skills.join(','))
      if (session?.user?.id) params.append('userId', session.user.id)

      const response = await fetch(`/api/jobs?${params}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch jobs')
      }

      const data: JobsResponse = await response.json()

      if (resetJobs || page === 1) {
        setJobs(data.jobs)
      } else {
        setJobs(prev => [...prev, ...data.jobs])
      }

      setHasMore(data.hasMore)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Error fetching jobs:', err)
    } finally {
      setLoading(false)
    }
  }

  const refetch = () => {
    fetchJobs(true)
  }

  useEffect(() => {
    if (autoFetch) {
      fetchJobs(true)
    }
  }, [search, location, company, salaryMin, salaryMax, dateFrom, dateTo, JSON.stringify(skills), sortBy, sortOrder, page, session?.user?.id, autoFetch])

  return {
    jobs,
    loading,
    error,
    hasMore,
    fetchJobs,
    refetch
  }
}

// Hook for saving/removing jobs
export function useSaveJob() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const saveJob = async (jobId: string) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          action: 'save'
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save job')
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

  const removeJob = async (jobId: string) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          action: 'remove'
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to remove job')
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
    saveJob,
    removeJob,
    loading,
    error
  }
} 