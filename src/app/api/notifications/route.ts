import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Mock email service - in production use services like Resend, SendGrid, or Nodemailer
interface EmailNotification {
  to: string
  subject: string
  type: 'job_alert' | 'application_update' | 'interview_reminder'
  data: string
}

interface EmailContentData {
  jobId?: string
  applicationId?: string
  customMessage?: string
  userName: string
}

interface NotificationPreferences {
  jobAlerts: boolean
  applicationUpdates: boolean
  interviewReminders: boolean
  weeklyDigest: boolean
  emailFrequency: 'daily' | 'weekly' | 'instant'
  categories: string[]
  salaryRange: { min: number; max: number }
  locations: string[]
}

interface NotificationRequest {
  type: 'job_alert' | 'application_update' | 'interview_reminder'
  jobId?: string
  applicationId?: string
  customMessage?: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: NotificationRequest = await request.json()
    const { type, jobId, applicationId, customMessage } = body

    if (!type) {
      return NextResponse.json({ 
        error: 'Notification type is required' 
      }, { status: 400 })
    }

    const userEmail = session.user.email
    if (!userEmail) {
      return NextResponse.json({ 
        error: 'User email not found' 
      }, { status: 400 })
    }

    // Generate email content based on notification type
    const emailContent = generateEmailContent(type, {
      jobId,
      applicationId,
      customMessage,
      userName: session.user.name || 'there'
    })

    // In production, send actual email here
    const emailNotification: EmailNotification = {
      to: userEmail,
      subject: emailContent.subject,
      type,
      data: emailContent.html
    }

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Mock successful email delivery
    console.log('📧 Email notification sent:', emailNotification)

    return NextResponse.json({
      success: true,
      message: `${type.replace('_', ' ')} notification sent successfully`,
      notificationId: `notif_${Date.now()}`,
      sentAt: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error sending notification:', error)
    return NextResponse.json({ 
      error: 'Failed to send notification' 
    }, { status: 500 })
  }
}

// GET endpoint to retrieve notification preferences
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Mock user notification preferences
    const preferences = {
      jobAlerts: true,
      applicationUpdates: true,
      interviewReminders: true,
      weeklyDigest: true,
      emailFrequency: 'daily', // daily, weekly, instant
      categories: ['frontend', 'fullstack', 'react'],
      salaryRange: { min: 100000, max: 200000 },
      locations: ['San Francisco', 'Remote', 'New York']
    }

    return NextResponse.json({
      success: true,
      preferences
    })

  } catch (error) {
    console.error('Error fetching notification preferences:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch preferences' 
    }, { status: 500 })
  }
}

// PUT endpoint to update notification preferences
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const preferences: NotificationPreferences = await request.json()
    
    // In production, save to database
    console.log('💾 Updated notification preferences for user:', session.user.id, preferences)

    return NextResponse.json({
      success: true,
      message: 'Notification preferences updated successfully',
      preferences
    })

  } catch (error) {
    console.error('Error updating notification preferences:', error)
    return NextResponse.json({ 
      error: 'Failed to update preferences' 
    }, { status: 500 })
  }
}

function generateEmailContent(type: string, data: EmailContentData) {
  const { jobId, applicationId, customMessage, userName } = data

  switch (type) {
    case 'job_alert':
      return {
        subject: '🎯 New Job Matches Found - TailorAI',
        html: `
          <div style="font-family: Inter, system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #0284c7; margin: 0;">🎯 TailorAI</h1>
              <h2 style="color: #525252; font-weight: 500;">New Job Matches Found!</h2>
            </div>
            
            <p>Hi ${userName},</p>
            
            <p>Great news! We've found new job opportunities that match your profile and preferences.</p>
            
            <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <h3 style="color: #075985; margin: 0 0 10px 0;">✨ Highlights</h3>
              <ul style="color: #525252; margin: 0;">
                <li>3 new high-match jobs (85%+ compatibility)</li>
                <li>2 remote opportunities</li>
                <li>Average salary range: $120k - $180k</li>
              </ul>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/dashboard" 
                 style="background: #0284c7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
                View New Jobs
              </a>
            </div>
            
            <p style="color: #737373; font-size: 14px; text-align: center;">
              Don't want these emails? 
              <a href="${process.env.NEXTAUTH_URL}/dashboard?tab=profile" style="color: #0284c7;">Update your preferences</a>
            </p>
          </div>
        `
      }

    case 'application_update':
      return {
        subject: '📋 Application Status Update - TailorAI',
        html: `
          <div style="font-family: Inter, system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #0284c7; margin: 0;">📋 TailorAI</h1>
              <h2 style="color: #525252; font-weight: 500;">Application Status Update</h2>
            </div>
            
            <p>Hi ${userName},</p>
            
            <p>Your application status has been updated!</p>
            
            <div style="background: #dcfce7; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <h3 style="color: #15803d; margin: 0 0 10px 0;">🎉 Good News!</h3>
              <p style="color: #166534; margin: 0;">Your application for <strong>Senior Frontend Developer</strong> at <strong>TechCorp Inc.</strong> has moved to the interview stage!</p>
            </div>
            
            <p>${customMessage || 'Keep up the great work! Your tailored resume and cover letter made a strong impression.'}</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/dashboard?tab=applications" 
                 style="background: #0284c7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
                View Application Details
              </a>
            </div>
          </div>
        `
      }

    case 'interview_reminder':
      return {
        subject: '⏰ Interview Reminder - TailorAI',
        html: `
          <div style="font-family: Inter, system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #0284c7; margin: 0;">⏰ TailorAI</h1>
              <h2 style="color: #525252; font-weight: 500;">Interview Reminder</h2>
            </div>
            
            <p>Hi ${userName},</p>
            
            <p>This is a friendly reminder about your upcoming interview!</p>
            
            <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <h3 style="color: #b45309; margin: 0 0 10px 0;">📅 Interview Details</h3>
              <ul style="color: #92400e; margin: 0;">
                <li><strong>Position:</strong> Senior Frontend Developer</li>
                <li><strong>Company:</strong> TechCorp Inc.</li>
                <li><strong>Date:</strong> Tomorrow at 2:00 PM PST</li>
                <li><strong>Type:</strong> Video Interview (Zoom)</li>
              </ul>
            </div>
            
            <p>${customMessage || 'Good luck! Review your tailored resume and practice your responses to common interview questions.'}</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/dashboard?tab=applications" 
                 style="background: #0284c7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
                View Interview Prep
              </a>
            </div>
          </div>
        `
      }

    default:
      return {
        subject: '📧 TailorAI Notification',
        html: `
          <div style="font-family: Inter, system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #0284c7;">TailorAI</h1>
            <p>Hi ${userName},</p>
            <p>${customMessage || 'You have a new notification from TailorAI.'}</p>
          </div>
        `
      }
  }
} 