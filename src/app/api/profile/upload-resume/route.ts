import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ResumeParserService } from '@/lib/services/resume-parser'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('Processing resume upload for user:', session.user.id)

    const formData = await request.formData()
    const file = formData.get('resume') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ 
        error: 'File too large. Please upload a file smaller than 10MB.' 
      }, { status: 400 })
    }

    // Get file buffer and type
    const buffer = Buffer.from(await file.arrayBuffer())
    const mimeType = file.type
    const filename = file.name

    console.log('File info:', { filename, mimeType, size: file.size })

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/latex',
      'application/x-latex'
    ]
    
    if (!allowedTypes.includes(mimeType)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Please upload a PDF, DOCX, TXT, or LaTeX file.' 
      }, { status: 400 })
    }

    // Parse the resume using the new service
    let parsedResume
    try {
      console.log('Starting resume parsing...')
      parsedResume = await ResumeParserService.parseResume(buffer, mimeType, filename)
      console.log('Resume parsed successfully. Extracted skills:', parsedResume.extractedData.skills.length)
    } catch (parseError) {
      console.error('Resume parsing error:', parseError)
      return NextResponse.json({ 
        error: parseError instanceof Error ? parseError.message : 'Failed to parse resume content.'
      }, { status: 400 })
    }

    // Validate extracted text
    if (!parsedResume.cleanedText || parsedResume.cleanedText.trim().length < 50) {
      return NextResponse.json({ 
        error: 'Could not extract sufficient text from the file. Please check the file content.' 
      }, { status: 400 })
    }

    // Check if profile exists, create if it doesn't
    console.log('Checking if profile exists for user:', session.user.id)
    const { data: existingProfile, error: profileCheckError } = await supabase
      .from('profiles')
      .select('id, user_id, name, skills')
      .eq('user_id', session.user.id)
      .single()

    if (profileCheckError && profileCheckError.code !== 'PGRST116') {
      console.error('Error checking profile:', profileCheckError)
      return NextResponse.json({ 
        error: 'Database error while checking profile' 
      }, { status: 500 })
    }

    let currentProfile = existingProfile

    // Create profile if it doesn't exist
    if (!existingProfile) {
      console.log('Profile not found, creating new profile for user:', session.user.id)
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          user_id: session.user.id,
          name: session.user.email || 'New User'
        })
        .select('id, user_id, name, skills')
        .single()

      if (createError) {
        console.error('Error creating profile:', createError)
        return NextResponse.json({ 
          error: 'Failed to create user profile' 
        }, { status: 500 })
      }

      currentProfile = newProfile
      console.log('Profile created successfully:', newProfile.id)
    }

    // Prepare update data for profile
    const profileUpdate: {
      resume_text: string
      name?: string
      skills?: string[]
    } = {
      resume_text: parsedResume.cleanedText
    }

    // Update name if not set and we extracted one
    if (!currentProfile?.name && parsedResume.extractedData.name) {
      profileUpdate.name = parsedResume.extractedData.name
      console.log('Auto-updating name to:', parsedResume.extractedData.name)
    }

    // Merge skills - add extracted skills to existing ones
    if (parsedResume.extractedData.skills.length > 0) {
      const existingSkills = currentProfile?.skills || []
      const newSkills = [...new Set([...existingSkills, ...parsedResume.extractedData.skills])]
      profileUpdate.skills = newSkills
      console.log('Merging skills. Existing:', existingSkills.length, 'New total:', newSkills.length)
    }

    // Update profile with resume text and extracted data
    console.log('Updating profile with parsed data...')
    const { data, error } = await supabase
      .from('profiles')
      .update(profileUpdate)
      .eq('user_id', session.user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile with resume:', error)
      console.error('Profile update payload:', profileUpdate)
      return NextResponse.json({ 
        error: `Failed to save resume: ${error.message}`,
        details: error 
      }, { status: 500 })
    }

    console.log('Profile updated successfully!')

    return NextResponse.json({ 
      message: 'Resume uploaded and parsed successfully',
      resumeText: parsedResume.cleanedText,
      parsedData: {
        extractedInfo: parsedResume.extractedData,
        wordCount: parsedResume.wordCount,
        confidence: parsedResume.confidence,
        autoUpdatedFields: {
          name: !currentProfile?.name && parsedResume.extractedData.name ? parsedResume.extractedData.name : null,
          skillsAdded: parsedResume.extractedData.skills.length
        }
      },
      profile: data
    })

  } catch (error) {
    console.error('Resume upload API error:', error)
    return NextResponse.json({ 
      error: 'Internal server error. Please try again.',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 