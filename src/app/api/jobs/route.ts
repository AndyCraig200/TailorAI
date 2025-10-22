import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const location = searchParams.get('location')
    const company = searchParams.get('company')
    const salaryMin = searchParams.get('salaryMin')
    const salaryMax = searchParams.get('salaryMax')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const skills = searchParams.get('skills') // comma-separated skills to search in requirements
    const sortBy = searchParams.get('sortBy') || 'posted_date' // posted_date, salary_min, salary_max, title, company
    const sortOrder = searchParams.get('sortOrder') || 'desc' // asc, desc
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const userId = searchParams.get('userId')



    // Calculate offset for pagination
    const offset = (page - 1) * limit

    // Build the query
    let query = supabase
      .from('jobs')
      .select('*')
      .eq('is_active', true)

    // Add search filter if provided (enhanced to include requirements)
    if (search) {
      query = query.or(`title.ilike.%${search}%,company.ilike.%${search}%,description.ilike.%${search}%,requirements.ilike.%${search}%`)
    }

    // Add company filter if provided
    if (company && company !== 'all') {
      query = query.ilike('company', `%${company}%`)
    }

    // Add location filter if provided
    if (location && location !== 'all') {
      if (location === 'remote') {
        query = query.ilike('location', '%remote%')
      } else {
        query = query.ilike('location', `%${location}%`)
      }
    }

    // Add salary range filters
    if (salaryMin) {
      const minSalary = parseInt(salaryMin)
      if (!isNaN(minSalary)) {
        // Job's max salary should be >= user's minimum requirement
        query = query.gte('salary_max', minSalary)
      }
    }

    if (salaryMax) {
      const maxSalary = parseInt(salaryMax)
      if (!isNaN(maxSalary)) {
        // Job's min salary should be <= user's maximum budget
        query = query.lte('salary_min', maxSalary)
      }
    }

    // Add date range filters
    if (dateFrom) {
      query = query.gte('posted_date', dateFrom)
    }

    if (dateTo) {
      query = query.lte('posted_date', dateTo)
    }

    // Add skills filter (search in requirements field)
    if (skills) {
      const skillList = skills.split(',').map(skill => skill.trim()).filter(Boolean)
      if (skillList.length > 0) {
        // Create OR condition for each skill in requirements
        const skillConditions = skillList.map(skill => `requirements.ilike.%${skill}%`).join(',')
        query = query.or(skillConditions)
      }
    }

    // Add sorting
    const validSortFields = ['posted_date', 'salary_min', 'salary_max', 'title', 'company', 'created_at']
    const validSortOrders = ['asc', 'desc']
    
    if (validSortFields.includes(sortBy) && validSortOrders.includes(sortOrder)) {
      query = query.order(sortBy, { ascending: sortOrder === 'asc' })
    } else {
      // Default sorting
      query = query.order('posted_date', { ascending: false })
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1)

    const { data: jobs, error } = await query

    if (error) {
      console.error('Error fetching jobs:', error)
      return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 })
    }

    // Only use personalized recommendations if no search filters are active
    const hasActiveFilters = search || location || company || salaryMin || salaryMax || 
                            dateFrom || dateTo || skills || sortBy !== 'posted_date' || sortOrder !== 'desc'
    
    // If user ID is provided AND no search filters are active, get personalized recommendations
    if (userId && !hasActiveFilters) {
      const { data: recommendations, error: recError } = await supabase
        .rpc('get_job_recommendations', { user_uuid: userId })
        .limit(limit)

      if (recError) {
        console.error('Error fetching recommendations:', recError)
        // Fall back to regular jobs if recommendations fail
      } else if (recommendations) {
        return NextResponse.json({ 
          jobs: recommendations,
          hasMore: recommendations.length === limit
        })
      }
    }

    // For non-personalized requests or fallback, return regular jobs
    const jobsWithDefaultMatchScore = jobs.map(job => ({
      ...job,
      match_score: 75 // Default match score when no user profile
    }))

    return NextResponse.json({ 
      jobs: jobsWithDefaultMatchScore,
      hasMore: jobs.length === limit
    })

  } catch (error) {
    console.error('Jobs API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Add a job to user's saved jobs
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { jobId, action } = await request.json()

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 })
    }

    if (action === 'save') {
      // Check if job is already saved
      const { data: existingApp } = await supabase
        .from('applications')
        .select('id')
        .eq('user_id', session.user.id)
        .eq('job_id', jobId)
        .eq('status', 'saved')
        .single()

      if (existingApp) {
        return NextResponse.json({ message: 'Job already saved' })
      }

      // Save job to applications table with 'saved' status
      const { data, error } = await supabase
        .from('applications')
        .insert({
          user_id: session.user.id,
          job_id: jobId,
          status: 'saved'
        })
        .select()

      if (error) {
        console.error('Error saving job:', error)
        return NextResponse.json({ error: 'Failed to save job' }, { status: 500 })
      }

      return NextResponse.json({ message: 'Job saved successfully', data })
    }

    if (action === 'remove') {
      // Remove job from saved jobs
      const { error } = await supabase
        .from('applications')
        .delete()
        .eq('user_id', session.user.id)
        .eq('job_id', jobId)
        .eq('status', 'saved')

      if (error) {
        console.error('Error removing job:', error)
        return NextResponse.json({ error: 'Failed to remove job' }, { status: 500 })
      }

      return NextResponse.json({ message: 'Job removed successfully' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    
  } catch (error) {
    console.error('Jobs POST API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
} 