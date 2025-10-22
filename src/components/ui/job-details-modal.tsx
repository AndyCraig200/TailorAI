"use client"

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { JobApplicationModal } from '@/components/ui/job-application-modal'
import { 
  MapPin, 
  DollarSign, 
  Calendar, 
  Building2, 
  ExternalLink, 
  Heart, 
  HeartOff,
  Clock,
  CheckCircle2,
  AlertCircle,
  Users,
  Briefcase
} from 'lucide-react'
import { type Job } from '@/lib/hooks/useJobs'
import { type Profile } from '@/lib/hooks/useProfile'

interface JobDetailsModalProps {
  job: Job
  children: React.ReactNode
  profile?: Profile | null
  profileLoading?: boolean
  onSave?: (jobId: string) => Promise<void>
  onRemove?: (jobId: string) => Promise<void>
  saveLoading?: boolean
  saved?: boolean
}

export function JobDetailsModal({
  job,
  children,
  profile,
  profileLoading = false,
  onSave,
  onRemove,
  saveLoading = false,
  saved = false
}: JobDetailsModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  
  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Salary not specified'
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `$${min.toLocaleString()}+`
    return `Up to $${max?.toLocaleString()}`
  }

  const formatPostedDate = (dateString: string | null) => {
    if (!dateString) return 'Recently posted'
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return 'Posted yesterday'
    if (diffDays < 7) return `Posted ${diffDays} days ago`
    if (diffDays < 30) return `Posted ${Math.floor(diffDays / 7)} weeks ago`
    return `Posted ${Math.floor(diffDays / 30)} months ago`
  }

  const extractSkills = (requirements: string | null) => {
    if (!requirements) return []
    
    const skillKeywords = [
      'React', 'Vue', 'Angular', 'JavaScript', 'TypeScript', 'Node.js', 'Python',
      'Java', 'C#', 'C++', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
      'HTML', 'CSS', 'SASS', 'SCSS', 'Tailwind', 'Bootstrap', 'SQL', 'MongoDB',
      'PostgreSQL', 'MySQL', 'Redis', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
      'Git', 'GraphQL', 'REST', 'API', 'Microservices', 'DevOps', 'CI/CD',
      'Machine Learning', 'AI', 'Data Science', 'Analytics', 'Agile', 'Scrum'
    ]
    
    const foundSkills = skillKeywords.filter(skill => 
      requirements.toLowerCase().includes(skill.toLowerCase())
    )
    
    return foundSkills
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800'
    if (score >= 60) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  const getMatchScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle2 className="h-4 w-4" />
    if (score >= 60) return <Clock className="h-4 w-4" />
    return <AlertCircle className="h-4 w-4" />
  }

  const formatDescription = (text: string | null) => {
    if (!text) return []
    
    // Split by common delimiters and clean up
    const lines = text
      .split(/\n|•|\*|-/)
      .map(line => line.trim())
      .filter(line => line.length > 10) // Filter out very short lines
      
    return lines
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <DialogTitle className="text-2xl">{job.title}</DialogTitle>
              <DialogDescription className="text-lg flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                {job.company}
              </DialogDescription>
            </div>
            
            {job.match_score && (
              <Badge variant="secondary" className={getMatchScoreColor(job.match_score)}>
                <div className="flex items-center gap-1">
                  {getMatchScoreIcon(job.match_score)}
                  {job.match_score}% match
                </div>
              </Badge>
            )}
          </div>
        </DialogHeader>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Job Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{job.location || 'Location not specified'}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{formatSalary(job.salary_min, job.salary_max)}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{formatPostedDate(job.posted_date)}</span>
                  </div>
                  
                  {job.source_url && (
                    <div className="flex items-center gap-2">
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                      <a 
                        href={job.source_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View Original Posting
                      </a>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Job Description */}
            {job.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    {formatDescription(job.description).length > 0 ? (
                      <ul className="space-y-2">
                        {formatDescription(job.description).map((line, index) => (
                          <li key={index} className="text-sm text-gray-700">
                            {line}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {job.description}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Requirements */}
            {job.requirements && (
              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    {formatDescription(job.requirements).length > 0 ? (
                      <ul className="space-y-2">
                        {formatDescription(job.requirements).map((line, index) => (
                          <li key={index} className="text-sm text-gray-700">
                            {line}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {job.requirements}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Skills */}
            {extractSkills(job.requirements).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Required Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {extractSkills(job.requirements).map((skill: string, index: number) => (
                      <Badge 
                        key={index} 
                        variant="outline" 
                        className="text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Match Score Details */}
            {job.match_score && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Match Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Overall Match</span>
                    <Badge variant="secondary" className={getMatchScoreColor(job.match_score)}>
                      {job.match_score}%
                    </Badge>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        job.match_score >= 80 ? 'bg-green-500' :
                        job.match_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${job.match_score}%` }}
                    />
                  </div>
                  
                  <p className="text-xs text-muted-foreground">
                    {job.match_score >= 80 && "Excellent match! This role aligns very well with your profile."}
                    {job.match_score >= 60 && job.match_score < 80 && "Good match. Consider applying if interested."}
                    {job.match_score < 60 && "Lower match. Review requirements carefully."}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <JobApplicationModal 
                  job={job} 
                  profile={profile} 
                  profileLoading={profileLoading}
                >
                  <Button className="w-full">
                    Apply Now
                  </Button>
                </JobApplicationModal>
                
                {saved ? (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => onRemove?.(job.id)}
                    disabled={saveLoading}
                  >
                    <HeartOff className="h-4 w-4 mr-2" />
                    Remove from Saved
                  </Button>
                ) : (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => onSave?.(job.id)}
                    disabled={saveLoading}
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Save Job
                  </Button>
                )}
                
                {job.source_url && (
                  <Button 
                    variant="ghost" 
                    className="w-full"
                    asChild
                  >
                    <a 
                      href={job.source_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Original
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}