import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import OpenAI from 'openai'
import { TailorResumeRequest, TailorResumeResponse } from '@/types'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 500 })
    }

    const startTime = Date.now()
    const body: TailorResumeRequest = await request.json()
    const { resumeText, jobDescription } = body

    if (!resumeText || !jobDescription) {
      return NextResponse.json({ 
        error: 'Resume text and job description are required' 
      }, { status: 400 })
    }

    // Tailor the resume
    const resumePrompt = `
You are an expert resume writer and career consultant. Your task is to tailor the provided resume for a specific job posting while keeping all information truthful and accurate.

INSTRUCTIONS:
1. Analyze the job description to understand key requirements, skills, and qualifications
2. Reorganize and emphasize relevant experience that matches the job requirements
3. Use keywords from the job description naturally throughout the resume
4. Keep the professional format and structure
5. Ensure all information remains truthful - do not add fake experience or skills
6. Optimize for ATS (Applicant Tracking Systems) by using relevant keywords
7. Maintain proper grammar and professional language

ORIGINAL RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return ONLY the tailored resume text without any additional commentary or formatting markers:
    `.trim()

    // Generate cover letter
    const coverLetterPrompt = `
You are an expert cover letter writer. Create a compelling, personalized cover letter for this job application.

INSTRUCTIONS:
1. Write a professional 3-paragraph cover letter
2. First paragraph: Hook + mention specific role and company
3. Second paragraph: Highlight 2-3 most relevant experiences/skills that match the job
4. Third paragraph: Show enthusiasm and call to action
5. Use a professional but engaging tone
6. Keep it concise (under 300 words)
7. Use specific examples from the resume where possible
8. Avoid generic phrases

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return ONLY the cover letter text without any additional commentary or formatting:
    `.trim()

    try {
      // Execute both API calls in parallel for better performance
      const [resumeResponse, coverLetterResponse] = await Promise.all([
        openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: resumePrompt }],
          max_tokens: 1500,
          temperature: 0.3,
        }),
        openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: coverLetterPrompt }],
          max_tokens: 800,
          temperature: 0.4,
        })
      ])

      const tailoredResume = resumeResponse.choices[0]?.message?.content?.trim()
      const coverLetter = coverLetterResponse.choices[0]?.message?.content?.trim()

      if (!tailoredResume || !coverLetter) {
        throw new Error('Failed to generate tailored content')
      }

      const processingTime = Date.now() - startTime

      const response: TailorResumeResponse = {
        tailoredResume,
        coverLetter,
        processingTime
      }

      return NextResponse.json(response)

    } catch (openaiError) {
      console.error('OpenAI API error:', openaiError)
      
      // Return fallback response if OpenAI fails
      const response: TailorResumeResponse = {
        tailoredResume: resumeText, // Return original resume as fallback
        coverLetter: generateFallbackCoverLetter(jobDescription),
        processingTime: Date.now() - startTime
      }

      return NextResponse.json(response, { 
        status: 200,
        headers: { 'X-Fallback': 'true' }
      })
    }

  } catch (error) {
    console.error('Error in tailor API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Fallback cover letter generator
function generateFallbackCoverLetter(jobDescription: string): string {
  const companyMatch = jobDescription.match(/company[:\s]*([\w\s]+)/i)
  const roleMatch = jobDescription.match(/(?:position|role|job)[:\s]*([\w\s]+)/i)
  
  const company = companyMatch?.[1]?.trim() || 'your company'
  const role = roleMatch?.[1]?.trim() || 'this position'

  return `Dear Hiring Manager,

I am writing to express my strong interest in the ${role} position at ${company}. Based on the job description, I believe my skills and experience make me an excellent candidate for this role.

My background includes relevant experience that aligns well with your requirements. I am particularly excited about the opportunity to contribute to your team and help drive success in this role.

I would welcome the opportunity to discuss how my experience can benefit ${company}. Thank you for considering my application.

Best regards,
[Your Name]`
} 