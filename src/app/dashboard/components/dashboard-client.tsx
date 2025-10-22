'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { JobCard, ApplicationCard } from '@/components/ui/job-card'
import { Skeleton } from '@/components/ui/skeleton'
import AdvancedJobSearch, { SearchFilters } from '@/components/ui/advanced-job-search'
import { AlertCircle, Briefcase, Heart, Settings, TrendingUp, Brain, LogOut, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useJobs, useSaveJob, type Job } from '@/lib/hooks/useJobs'
import { useApplications, type Application } from '@/lib/hooks/useApplications'
import { useProfile } from '@/lib/hooks/useProfile'

export default function DashboardClient() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  // Enhanced search filters state
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    search: '',
    location: '',
    company: '',
    salaryMin: undefined,
    salaryMax: undefined,
    dateFrom: undefined,
    dateTo: undefined,
    skills: [],
    sortBy: 'posted_date',
    sortOrder: 'desc'
  })

  // Use enhanced data hooks with all search parameters
  const { jobs, loading: jobsLoading, refetch: refetchJobs } = useJobs({
    search: searchFilters.search,
    location: searchFilters.location,
    company: searchFilters.company,
    salaryMin: searchFilters.salaryMin,
    salaryMax: searchFilters.salaryMax,
    dateFrom: searchFilters.dateFrom,
    dateTo: searchFilters.dateTo,
    skills: searchFilters.skills,
    sortBy: searchFilters.sortBy,
    sortOrder: searchFilters.sortOrder,
    limit: 12
  })

  const { saveJob, removeJob, loading: saveLoading } = useSaveJob()
  
  const { applications } = useApplications({ limit: 10 })
  const savedJobsData = useApplications({ status: 'saved', limit: 10 })
  
  // Centralized profile data for all JobApplicationModal instances
  const { profile: userProfile, loading: profileLoading } = useProfile()

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/login')
      return
    }
  }, [session, status, router])

  // Show loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Brain className="h-12 w-12 text-primary mx-auto mb-4 animate-spin" />
          <p>Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const handleSaveJob = async (jobId: string) => {
    try {
      if (!jobId) {
        console.error('Job ID is null or undefined')
        return
      }
      await saveJob(jobId)
      refetchJobs()
      savedJobsData.refetch()
    } catch (error) {
      console.error('Error saving job:', error)
    }
  }

  const handleRemoveJob = async (jobId: string) => {
    try {
      await removeJob(jobId)
      refetchJobs()
      savedJobsData.refetch()
    } catch (error) {
      console.error('Error removing job:', error)
    }
  }

  const handleSearch = () => {
    refetchJobs()
  }

  const handleFiltersChange = (newFilters: SearchFilters) => {
    setSearchFilters(newFilters)
  }

  // Calculate stats from real data - using applications as array directly
  const activeApplications = applications.filter((app: Application) => 
    ['applied', 'interview'].includes(app.status)
  ).length || 0

  const savedJobsCount = savedJobsData.applications?.length || 0
  
  const avgMatchScore = jobs.length > 0 
    ? Math.round(jobs.reduce((sum, job) => sum + (job.match_score || 75), 0) / jobs.length)
    : 75

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">TailorAI</span>
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">
                {session.user?.email}
              </span>
              <Link href="/profile">
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                  Profile
              </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => signOut({ callbackUrl: '/login' })}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {session.user?.name || session.user?.email?.split('@')[0]}!
          </h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Discover your next opportunity with AI-powered job matching.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Applications</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeApplications}</div>
              <p className="text-xs text-muted-foreground">
                In progress
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Job Matches</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jobs.length}</div>
              <p className="text-xs text-muted-foreground">
                Available opportunities
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Saved Jobs</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{savedJobsCount}</div>
              <p className="text-xs text-muted-foreground">
                Ready to apply
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Match</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgMatchScore}%</div>
              <p className="text-xs text-muted-foreground">
                Based on your profile
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="recommendations" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recommendations">My Jobs</TabsTrigger>
            <TabsTrigger value="applications">My Applications</TabsTrigger>
            <TabsTrigger value="saved">Saved Jobs</TabsTrigger>
          </TabsList>
          
          <TabsContent value="recommendations" className="space-y-4">
            {/* Enhanced Search Component */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold">Job Recommendations</h2>
                <p className="text-sm text-muted-foreground">
                  AI-powered job matches with advanced search capabilities
                </p>
              </div>
              
              <AdvancedJobSearch
                filters={searchFilters}
                onFiltersChange={handleFiltersChange}
                onSearch={handleSearch}
                loading={jobsLoading}
              />
            </div>

            {/* Job Recommendations Grid */}
            {jobsLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={`skeleton-${i}`}>
                    <CardHeader>
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-20 w-full mb-4" />
                      <div className="flex gap-2">
                        <Skeleton className="h-8 flex-1" />
                        <Skeleton className="h-8 w-16" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <Card className="p-8 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria or check back later for new opportunities.
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job: Job, i: number) => (
                  <JobCard
                    key={`job-${job.id || i}`}
                    job={job}
                    profile={userProfile}
                    profileLoading={profileLoading}
                    showMatchScore={true}
                    showSkills={true}
                    onSave={handleSaveJob}
                    saveLoading={saveLoading}
                    saved={false}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="applications" className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">My Applications</h2>
              <p className="text-sm text-muted-foreground">
                Track your job application progress
              </p>
            </div>

            {applications.length === 0 ? (
              <Card className="p-8 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
                <p className="text-muted-foreground">
                  Start applying to jobs to track your progress here.
                </p>
              </Card>
            ) : (
              <div className="grid gap-4">
                {applications.map((app: Application) => (
                  <ApplicationCard
                    key={app.id}
                    application={app}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="saved" className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Saved Jobs</h2>
              <p className="text-sm text-muted-foreground">
                Jobs you&apos;ve saved for later
              </p>
            </div>

            {savedJobsData.applications?.length === 0 ? (
              <Card className="p-8 text-center">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No saved jobs</h3>
                <p className="text-muted-foreground">
                  Save interesting jobs to apply to them later.
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {savedJobsData.applications?.map((app: Application) => {
                  if (!app.jobs) return null
                  
                  // Convert application job to proper Job type
                  const job: Job = {
                    ...app.jobs,
                    source_url: null,
                    is_active: true,
                    created_at: new Date().toISOString()
                  }
                  
                  return (
                    <JobCard
                      key={app.id}
                      job={job}
                      profile={userProfile}
                      profileLoading={profileLoading}
                      showMatchScore={false}
                      showSavedBadge={true}
                      showSkills={true}
                      onRemove={handleRemoveJob}
                      saveLoading={saveLoading}
                      saved={true}
                    />
                  )
                })}
              </div>
            )}
          </TabsContent>


        </Tabs>
      </div>
    </div>
  )
} 