import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // 'saved', 'applied', 'interview', etc.
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    // Build query to get applications with job details
    let query = supabase
      .from('applications')
      .select(`
        *,
        jobs (
          id,
          title,
          company,
          location,
          description,
          requirements,
          salary_min,
          salary_max,
          posted_date
        )
      `)
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })

    // Filter by status if provided
    if (status) {
      query = query.eq('status', status)
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1)

    const { data: applications, error } = await query

    if (error) {
      console.error('Error fetching applications:', error)
      return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 })
    }

    return NextResponse.json({ 
      applications: applications || [],
      hasMore: applications?.length === limit
    })

  } catch (error) {
    console.error('Applications GET API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { jobId, status, tailoredResume, coverLetter, notes } = await request.json()

    if (!jobId || !status) {
      return NextResponse.json({ error: 'Job ID and status are required' }, { status: 400 })
    }

    // Check if application already exists
    const { data: existingApp } = await supabase
      .from('applications')
      .select('id, status')
      .eq('user_id', session.user.id)
      .eq('job_id', jobId)
      .single()

    if (existingApp) {
      // Update existing application
      const { data, error } = await supabase
        .from('applications')
        .update({
          status,
          tailored_resume: tailoredResume,
          cover_letter: coverLetter,
          notes,
          applied_at: status === 'applied' ? new Date().toISOString() : existingApp.status === 'applied' ? undefined : null
        })
        .eq('id', existingApp.id)
        .select()
        .single()

      if (error) {
        console.error('Error updating application:', error)
        return NextResponse.json({ error: 'Failed to update application' }, { status: 500 })
      }

      return NextResponse.json({ 
        message: 'Application updated successfully', 
        application: data 
      })
    } else {
      // Create new application
      const { data, error } = await supabase
        .from('applications')
        .insert({
          user_id: session.user.id,
          job_id: jobId,
          status,
          tailored_resume: tailoredResume,
          cover_letter: coverLetter,
          notes,
          applied_at: status === 'applied' ? new Date().toISOString() : null
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating application:', error)
        return NextResponse.json({ error: 'Failed to create application' }, { status: 500 })
      }

      return NextResponse.json({ 
        message: 'Application created successfully', 
        application: data 
      }, { status: 201 })
    }

  } catch (error) {
    console.error('Applications POST API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { applicationId, status, notes } = await request.json()

    if (!applicationId) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('applications')
      .update({
        status,
        notes,
        applied_at: status === 'applied' ? new Date().toISOString() : undefined
      })
      .eq('id', applicationId)
      .eq('user_id', session.user.id) // Security: ensure user owns the application
      .select()
      .single()

    if (error) {
      console.error('Error updating application status:', error)
      return NextResponse.json({ error: 'Failed to update application' }, { status: 500 })
    }

    return NextResponse.json({ 
      message: 'Application updated successfully', 
      application: data 
    })

  } catch (error) {
    console.error('Applications PUT API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const applicationId = searchParams.get('id')

    if (!applicationId) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', applicationId)
      .eq('user_id', session.user.id) // Security: ensure user owns the application

    if (error) {
      console.error('Error deleting application:', error)
      return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Application deleted successfully' })

  } catch (error) {
    console.error('Applications DELETE API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
} 