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

    console.log('Testing database connection for user:', session.user.id)

    // Test 1: Check if we can connect to Supabase
    const { data: testConnection, error: connectionError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)

    if (connectionError) {
      console.error('Database connection error:', connectionError)
      return NextResponse.json({ 
        error: 'Database connection failed',
        details: connectionError 
      }, { status: 500 })
    }

    // Test 2: Check if user's profile exists
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', session.user.id)
      .single()

    // Test 3: If profile doesn't exist, try to create one
    let profileExists = true
    if (profileError && profileError.code === 'PGRST116') {
      profileExists = false
      console.log('Profile does not exist, attempting to create one...')
      
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          user_id: session.user.id,
          name: session.user.email || 'Test User'
        })
        .select()
        .single()

      if (createError) {
        console.error('Failed to create profile:', createError)
        return NextResponse.json({
          error: 'Failed to create profile',
          details: createError,
          tests: {
            dbConnection: true,
            profileExists: false,
            canCreateProfile: false
          }
        }, { status: 500 })
      }

      return NextResponse.json({
        message: 'Database tests passed - profile created',
        profile: newProfile,
        tests: {
          dbConnection: true,
          profileExists: false,
          canCreateProfile: true,
          profileCreated: true
        }
      })
    }

    if (profileError) {
      console.error('Profile check error:', profileError)
      return NextResponse.json({
        error: 'Profile check failed',
        details: profileError,
        tests: {
          dbConnection: true,
          profileExists: false,
          error: profileError.message
        }
      }, { status: 500 })
    }

    // Test 4: Try to update the profile
    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update({ name: profile.name || 'Test Update' })
      .eq('user_id', session.user.id)
      .select()
      .single()

    if (updateError) {
      console.error('Profile update test failed:', updateError)
      return NextResponse.json({
        error: 'Profile update test failed',
        details: updateError,
        tests: {
          dbConnection: true,
          profileExists: true,
          canUpdateProfile: false
        }
      }, { status: 500 })
    }

    return NextResponse.json({
      message: 'All database tests passed!',
      session: {
        userId: session.user.id,
        email: session.user.email
      },
      profile: updatedProfile,
      tests: {
        dbConnection: true,
        profileExists: profileExists,
        canUpdateProfile: true,
        allTestsPassed: true
      }
    })

  } catch (error) {
    console.error('Database test error:', error)
    return NextResponse.json({
      error: 'Database test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 