'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { ArrowLeft, User, FileText, Settings, Briefcase } from 'lucide-react'
import Link from 'next/link'
import { useProfile } from '@/lib/hooks/useProfile'
import BasicInfoForm from './basic-info-form'
import ResumeUpload from './resume-upload'
import SkillsManager from './skills-manager'
import JobPreferences from './job-preferences'

export default function ProfileClient() {
  const { data: session } = useSession()
  const router = useRouter()
  const { profile, loading, error, updateProfile, uploadResume } = useProfile()
  const [activeTab, setActiveTab] = useState('basic')

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="mb-8">
            <Skeleton className="h-8 w-48 mb-4" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-neutral-900">Profile Settings</h1>
                <p className="text-neutral-600 mt-1">
                  Manage your profile information and job preferences
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-neutral-600">Welcome back,</p>
              <p className="font-medium text-neutral-900">
                {profile?.name || session?.user?.email}
              </p>
            </div>
          </div>

          {error && (
            <Alert className="mb-6">
              <AlertDescription>
                {error}
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Profile Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Basic Info
            </TabsTrigger>
            <TabsTrigger value="resume" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Resume
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Skills
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Job Preferences
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Update your personal information and contact details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BasicInfoForm profile={profile} updateProfile={updateProfile} loading={loading} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="resume" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Resume Upload</CardTitle>
                <CardDescription>
                  Upload your resume to enable AI-powered job matching and tailoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResumeUpload profile={profile} uploadResume={uploadResume} updateProfile={updateProfile} loading={loading} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="skills" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Skills & Technologies</CardTitle>
                <CardDescription>
                  Add your technical skills and expertise to improve job recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SkillsManager profile={profile} updateProfile={updateProfile} loading={loading} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Job Preferences</CardTitle>
                <CardDescription>
                  Set your job search preferences including location, salary, and more
                </CardDescription>
              </CardHeader>
              <CardContent>
                <JobPreferences profile={profile} updateProfile={updateProfile} loading={loading} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
} 