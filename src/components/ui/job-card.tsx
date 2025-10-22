"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { JobApplicationModal } from '@/components/ui/job-application-modal'
import { JobDetailsModal } from '@/components/ui/job-details-modal'
import { Heart, HeartOff, Eye } from 'lucide-react'
import { type Job } from '@/lib/hooks/useJobs'
import { type Application } from '@/lib/hooks/useApplications'
import { type Profile } from '@/lib/hooks/useProfile'

interface JobCardProps {
  job: Job
  profile?: Profile | null | undefined
  profileLoading?: boolean
  showMatchScore?: boolean
  showSavedBadge?: boolean
  showSkills?: boolean
  onSave?: (jobId: string) => Promise<void>
  onRemove?: (jobId: string) => Promise<void>
  saveLoading?: boolean
  saved?: boolean
  className?: string
}

export function JobCard({
  job,
  profile,
  profileLoading = false,
  showMatchScore = true,
  showSavedBadge = false,
  showSkills = true,
  onSave,
  onRemove,
  saveLoading = false,
  saved = false,
  className = ""
}: JobCardProps) {
  
  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return null
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `$${min.toLocaleString()}+`
    return `Up to $${max?.toLocaleString()}`
  }

  const formatPostedDate = (dateString: string | null) => {
    if (!dateString) return 'Recently'
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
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
    
    return foundSkills.slice(0, 6) // Limit to 6 skills for display
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800'
    if (score >= 60) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  return (
    <Card className={`hover:shadow-md transition-shadow ${className}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <CardDescription>{job.company}</CardDescription>
          </div>
          <div className="flex gap-2">
            {showMatchScore && job.match_score && (
              <Badge variant="secondary" className={getMatchScoreColor(job.match_score)}>
                {job.match_score}% match
              </Badge>
            )}
            {showSavedBadge && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Saved
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">📍 {job.location || 'Location not specified'}</p>
          {formatSalary(job.salary_min, job.salary_max) && (
            <p className="text-sm text-muted-foreground">
              💰 {formatSalary(job.salary_min, job.salary_max)}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            📅 Posted {formatPostedDate(job.posted_date)}
          </p>
        </div>
        
        {/* Skills */}
        {showSkills && (
          <div className="flex flex-wrap gap-1">
            {extractSkills(job.requirements).map((skill: string, skillIndex: number) => (
              <Badge 
                key={`${job.id}-skill-${skillIndex}`} 
                variant="outline" 
                className="text-xs transition-all-smooth hover:scale-105"
              >
                {skill}
              </Badge>
            ))}
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          <JobApplicationModal 
            job={job} 
            profile={profile || null} 
            profileLoading={profileLoading}
          >
            <Button size="sm" className="flex-1">
              Apply Now
            </Button>
          </JobApplicationModal>
          
          {/* View Details Button */}
          <JobDetailsModal
            job={job}
            profile={profile || null}
            profileLoading={profileLoading}
            onSave={onSave}
            onRemove={onRemove}
            saveLoading={saveLoading}
            saved={saved}
          >
            <Button size="sm" variant="outline" className="px-3">
              <Eye className="h-4 w-4" />
            </Button>
          </JobDetailsModal>
          
          {/* Save/Remove Button */}
          {saved ? (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onRemove?.(job.id)}
              disabled={saveLoading}
              className="px-3"
            >
              <HeartOff className="h-4 w-4" />
            </Button>
          ) : (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onSave?.(job.id)}
              disabled={saveLoading}
              className="px-3"
            >
              <Heart className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Application Card Component for Applications tab
interface ApplicationCardProps {
  application: Application
  className?: string
}

export function ApplicationCard({ application, className = "" }: ApplicationCardProps) {
  const formatPostedDate = (dateString: string | null) => {
    if (!dateString) return 'Recently'
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'interview': return 'default'
      case 'applied': return 'secondary'
      case 'saved': return 'outline'
      case 'offer': return 'default'
      case 'rejected': return 'destructive'
      default: return 'outline'
    }
  }

  return (
    <Card className={`hover:shadow-md transition-shadow ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="font-medium">{application.jobs?.title || 'Unknown Position'}</h3>
            <p className="text-sm text-muted-foreground">{application.jobs?.company || 'Unknown Company'}</p>
            <p className="text-xs text-muted-foreground">
              Applied {application.applied_at ? formatPostedDate(application.applied_at) : formatPostedDate(application.created_at)}
            </p>
          </div>
          <div className="text-right space-y-2">
            <Badge variant={getStatusColor(application.status)}>
              {application.status}
            </Badge>
            {application.jobs && (
              <JobDetailsModal
                job={{
                  ...application.jobs,
                  source_url: null,
                  is_active: true,
                  created_at: new Date().toISOString()
                }}
              >
                <Button size="sm" variant="outline" className="ml-2">
                  View Details
                </Button>
              </JobDetailsModal>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}