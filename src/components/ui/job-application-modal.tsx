"use client"

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import { AlertCircle, Brain, FileText, Send, Sparkles, Clock, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Profile } from '@/lib/hooks/useProfile'
import { useApplicationActions } from '@/lib/hooks/useApplications'
import Link from 'next/link'

interface Job {
  id: string
  title: string
  company: string | null
  location: string | null
  description: string | null
  requirements: string | null
  salary_min: number | null
  salary_max: number | null
  match_score?: number
}

interface JobApplicationModalProps {
  job: Job
  children: React.ReactNode
  profile: Profile | null
  profileLoading: boolean
}

interface TailorResponse {
  tailoredResume: string
  coverLetter: string
  processingTime: number
}

export function JobApplicationModal({ job, children, profile, profileLoading }: JobApplicationModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [tailorResponse, setTailorResponse] = useState<TailorResponse | null>(null)
  const [applicationStatus, setApplicationStatus] = useState<'idle' | 'generating' | 'ready' | 'applying' | 'submitted'>('idle')
  const [error, setError] = useState<string | null>(null)
  
  // Application actions hook for database persistence
  const { createApplication } = useApplicationActions()

  const handleGenerateContent = async () => {
    // Check if user has uploaded a resume
    if (!profile?.resume_text || profile.resume_text.trim().length === 0) {
      setError('No resume found. Please upload your resume in your profile settings first.')
      return
    }

    if (!job.description) {
      setError('Job description is missing. Cannot tailor resume without job details.')
      return
    }

    setIsLoading(true)
    setError(null)
    setApplicationStatus('generating')

    try {
      const response = await fetch('/api/tailor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText: profile.resume_text,
          jobDescription: job.description + (job.requirements ? '\n\nRequirements:\n' + job.requirements : ''),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to tailor resume')
      }

      const data = await response.json()
      setTailorResponse(data)
      setApplicationStatus('ready')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate tailored content')
      setApplicationStatus('idle')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitApplication = async () => {
    if (!tailorResponse) return

    setIsLoading(true)
    setApplicationStatus('applying')

    try {
      // Save application to database with tailored content
      await createApplication(
        job.id,
        'applied',
        tailorResponse.tailoredResume,
        tailorResponse.coverLetter,
        `Applied via TailorAI on ${new Date().toLocaleDateString()}`
      )
      
      setApplicationStatus('submitted')
      
      // Close modal after successful submission
      setTimeout(() => {
        setIsOpen(false)
        setApplicationStatus('idle')
        setTailorResponse(null)
        setError(null)
      }, 3000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit application'
      setError(errorMessage)
      setApplicationStatus('ready')
    } finally {
      setIsLoading(false)
    }
  }

  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not specified'
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `$${min.toLocaleString()}+`
    return `Up to $${max?.toLocaleString()}`
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800'
    if (score >= 60) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  const hasResume = profile?.resume_text && profile.resume_text.trim().length > 0
  const isProfileLoading = profileLoading

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI-Powered Job Application
          </DialogTitle>
          <DialogDescription>
            Generate a tailored resume and cover letter using AI to match this specific job posting
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Job Information */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{job.title}</CardTitle>
                  <CardDescription className="text-lg font-medium">
                    {job.company} • {job.location}
                  </CardDescription>
                </div>
                {job.match_score && (
                  <Badge className={getMatchScoreColor(job.match_score)}>
                    {job.match_score}% Match
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Salary Range</h4>
                  <p className="text-sm text-muted-foreground">
                    {formatSalary(job.salary_min, job.salary_max)}
                  </p>
                </div>
                
                {job.description && (
                  <div>
                    <h4 className="font-medium mb-2">Job Description</h4>
                    <div className="text-sm text-muted-foreground max-h-32 overflow-y-auto">
                      {job.description.substring(0, 300)}
                      {job.description.length > 300 && '...'}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Resume Status Check */}
          {isProfileLoading ? (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  <span className="text-sm text-muted-foreground">Loading your profile...</span>
                </div>
              </CardContent>
            </Card>
          ) : !hasResume ? (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <div className="space-y-2">
                  <p className="font-medium">No resume found in your profile</p>
                  <p className="text-sm">You need to upload your resume before using AI tailoring.</p>
                  <Link href="/profile">
                    <Button variant="outline" size="sm" className="mt-2">
                      <FileText className="h-4 w-4 mr-2" />
                      Upload Resume in Profile
                    </Button>
                  </Link>
                </div>
              </AlertDescription>
            </Alert>
          ) : (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-900">Resume ready for tailoring</p>
                                         <p className="text-sm text-green-700">
                       {profile.resume_text?.length || 0} characters • 
                       {profile.resume_text?.split(/\s+/).length || 0} words
                     </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Generation Status */}
          {applicationStatus === 'idle' && hasResume && (
            <div className="flex justify-center">
              <Button 
                onClick={handleGenerateContent} 
                disabled={isLoading || !hasResume}
                size="lg"
                className="w-full max-w-md"
              >
                <Brain className="h-4 w-4 mr-2" />
                Generate Tailored Application
              </Button>
            </div>
          )}

          {applicationStatus === 'generating' && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="pt-6">
                <div className="text-center space-y-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="font-medium text-blue-900">AI is tailoring your application...</p>
                  <p className="text-sm text-blue-700">
                    Analyzing job requirements and optimizing your resume
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tailored Content Display */}
          {tailorResponse && applicationStatus === 'ready' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="h-4 w-4" />
                <span className="font-medium">Tailored content generated successfully!</span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Tailored Resume
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="max-h-64 overflow-y-auto text-sm bg-muted p-3 rounded">
                      <pre className="whitespace-pre-wrap font-mono">
                        {tailorResponse.tailoredResume.substring(0, 500)}
                        {tailorResponse.tailoredResume.length > 500 && '...'}
                      </pre>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Cover Letter
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="max-h-64 overflow-y-auto text-sm bg-muted p-3 rounded">
                      <pre className="whitespace-pre-wrap font-mono">
                        {tailorResponse.coverLetter.substring(0, 500)}
                        {tailorResponse.coverLetter.length > 500 && '...'}
                      </pre>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Generated in {tailorResponse.processingTime}ms
                </div>
                
                <Button onClick={handleSubmitApplication} disabled={isLoading}>
                  {isLoading ? 'Submitting...' : 'Submit Application'}
                </Button>
              </div>
            </div>
          )}

          {applicationStatus === 'applying' && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="pt-6">
                <div className="text-center space-y-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="font-medium text-blue-900">Submitting your application...</p>
                </div>
              </CardContent>
            </Card>
          )}

          {applicationStatus === 'submitted' && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="text-center space-y-3">
                  <CheckCircle2 className="h-8 w-8 text-green-600 mx-auto" />
                  <p className="font-medium text-green-900">Application submitted successfully!</p>
                  <p className="text-sm text-green-700">
                    Your tailored resume and cover letter have been sent to {job.company}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
} 