"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card'
import { Button } from './button'
import { Badge } from './badge'
import { Input } from './input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'
import { Alert, AlertDescription } from './alert'
import { Bell, BellOff, CheckCircle, Mail, Settings, Clock, AlertCircle } from 'lucide-react'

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

export function NotificationPreferences() {
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    jobAlerts: true,
    applicationUpdates: true,
    interviewReminders: true,
    weeklyDigest: true,
    emailFrequency: 'daily',
    categories: ['frontend', 'fullstack', 'react'],
    salaryRange: { min: 100000, max: 200000 },
    locations: ['San Francisco', 'Remote', 'New York']
  })
  
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [testNotificationSent, setTestNotificationSent] = useState(false)

  // Load preferences on component mount
  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/notifications')
      if (response.ok) {
        const data = await response.json()
        setPreferences(data.preferences)
      }
    } catch (error) {
      console.error('Failed to load preferences:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const savePreferences = async () => {
    setIsSaving(true)
    setError(null)
    setSuccess(false)
    
    try {
      const response = await fetch('/api/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      })

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      } else {
        throw new Error('Failed to save preferences')
      }
    } catch (error) {
      setError('Failed to save notification preferences. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const sendTestNotification = async () => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'job_alert',
          customMessage: 'This is a test notification to verify your email settings are working correctly.'
        }),
      })

      if (response.ok) {
        setTestNotificationSent(true)
        setTimeout(() => setTestNotificationSent(false), 5000)
      }
    } catch (error) {
      console.error('Failed to send test notification:', error)
    }
  }

  const updatePreference = (key: keyof NotificationPreferences, value: boolean | string | string[] | number | { min: number; max: number }) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const addLocation = (location: string) => {
    if (location && !preferences.locations.includes(location)) {
      updatePreference('locations', [...preferences.locations, location])
    }
  }

  const removeLocation = (location: string) => {
    updatePreference('locations', preferences.locations.filter(loc => loc !== location))
  }

  const addCategory = (category: string) => {
    if (category && !preferences.categories.includes(category)) {
      updatePreference('categories', [...preferences.categories, category])
    }
  }

  const removeCategory = (category: string) => {
    updatePreference('categories', preferences.categories.filter(cat => cat !== category))
  }

  if (isLoading) {
    return (
      <Card className="animate-fade-in-up">
        <CardHeader>
          <CardTitle>Loading notification preferences...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="skeleton h-4 w-3/4"></div>
            <div className="skeleton h-4 w-1/2"></div>
            <div className="skeleton h-4 w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Success/Error Messages */}
      {success && (
        <Alert className="bg-green-50 border-green-200 animate-slide-in-right">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            ✅ Notification preferences saved successfully!
          </AlertDescription>
        </Alert>
      )}

      {testNotificationSent && (
        <Alert className="bg-blue-50 border-blue-200 animate-slide-in-right">
          <Mail className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            📧 Test notification sent! Check your email inbox.
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive" className="animate-slide-in-right">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Email Notification Types */}
      <Card className="hover-lift transition-all-smooth">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Email Notifications
          </CardTitle>
          <CardDescription>
            Choose which email notifications you&apos;d like to receive
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div>
                <h4 className="font-medium">Job Alerts</h4>
                <p className="text-sm text-muted-foreground">Get notified when new job matches are found</p>
              </div>
              <Button
                variant={preferences.jobAlerts ? "default" : "outline"}
                size="sm"
                onClick={() => updatePreference('jobAlerts', !preferences.jobAlerts)}
                className="transition-all-smooth"
              >
                {preferences.jobAlerts ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div>
                <h4 className="font-medium">Application Updates</h4>
                <p className="text-sm text-muted-foreground">Status changes on your job applications</p>
              </div>
              <Button
                variant={preferences.applicationUpdates ? "default" : "outline"}
                size="sm"
                onClick={() => updatePreference('applicationUpdates', !preferences.applicationUpdates)}
                className="transition-all-smooth"
              >
                {preferences.applicationUpdates ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div>
                <h4 className="font-medium">Interview Reminders</h4>
                <p className="text-sm text-muted-foreground">Reminders about upcoming interviews</p>
              </div>
              <Button
                variant={preferences.interviewReminders ? "default" : "outline"}
                size="sm"
                onClick={() => updatePreference('interviewReminders', !preferences.interviewReminders)}
                className="transition-all-smooth"
              >
                {preferences.interviewReminders ? <Clock className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div>
                <h4 className="font-medium">Weekly Digest</h4>
                <p className="text-sm text-muted-foreground">Weekly summary of your job search activity</p>
              </div>
              <Button
                variant={preferences.weeklyDigest ? "default" : "outline"}
                size="sm"
                onClick={() => updatePreference('weeklyDigest', !preferences.weeklyDigest)}
                className="transition-all-smooth"
              >
                {preferences.weeklyDigest ? <Mail className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">Email Frequency</label>
            <Select 
              value={preferences.emailFrequency} 
              onValueChange={(value: 'daily' | 'weekly' | 'instant') => updatePreference('emailFrequency', value)}
            >
              <SelectTrigger className="transition-all-smooth focus-ring-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="instant">Instant (as they happen)</SelectItem>
                <SelectItem value="daily">Daily Digest</SelectItem>
                <SelectItem value="weekly">Weekly Summary</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Job Preferences */}
      <Card className="hover-lift transition-all-smooth">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Job Alert Preferences
          </CardTitle>
          <CardDescription>
            Customize what types of jobs you want to be notified about
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Minimum Salary</label>
              <Input
                type="number"
                value={preferences.salaryRange.min}
                onChange={(e) => updatePreference('salaryRange', {
                  ...preferences.salaryRange,
                  min: parseInt(e.target.value) || 0
                })}
                className="transition-all-smooth focus-ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Maximum Salary</label>
              <Input
                type="number"
                value={preferences.salaryRange.max}
                onChange={(e) => updatePreference('salaryRange', {
                  ...preferences.salaryRange,
                  max: parseInt(e.target.value) || 0
                })}
                className="transition-all-smooth focus-ring-primary"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Job Categories</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {preferences.categories.map((category) => (
                <Badge 
                  key={category} 
                  variant="secondary"
                  className="cursor-pointer transition-all-smooth hover:scale-105"
                  onClick={() => removeCategory(category)}
                >
                  {category} ✕
                </Badge>
              ))}
            </div>
            <Select onValueChange={(value) => addCategory(value)}>
              <SelectTrigger className="transition-all-smooth focus-ring-primary">
                <SelectValue placeholder="Add job category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="frontend">Frontend</SelectItem>
                <SelectItem value="backend">Backend</SelectItem>
                <SelectItem value="fullstack">Full Stack</SelectItem>
                <SelectItem value="mobile">Mobile</SelectItem>
                <SelectItem value="devops">DevOps</SelectItem>
                <SelectItem value="data">Data Science</SelectItem>
                <SelectItem value="design">UI/UX Design</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Preferred Locations</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {preferences.locations.map((location) => (
                <Badge 
                  key={location} 
                  variant="outline"
                  className="cursor-pointer transition-all-smooth hover:scale-105"
                  onClick={() => removeLocation(location)}
                >
                  {location} ✕
                </Badge>
              ))}
            </div>
            <Select onValueChange={(value) => addLocation(value)}>
              <SelectTrigger className="transition-all-smooth focus-ring-primary">
                <SelectValue placeholder="Add location preference" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Remote">Remote</SelectItem>
                <SelectItem value="San Francisco">San Francisco, CA</SelectItem>
                <SelectItem value="New York">New York, NY</SelectItem>
                <SelectItem value="Seattle">Seattle, WA</SelectItem>
                <SelectItem value="Austin">Austin, TX</SelectItem>
                <SelectItem value="Boston">Boston, MA</SelectItem>
                <SelectItem value="Los Angeles">Los Angeles, CA</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button 
          onClick={savePreferences} 
          disabled={isSaving}
          className="flex-1 hover-lift focus-ring-primary"
        >
          {isSaving ? 'Saving...' : 'Save Preferences'}
        </Button>
        <Button 
          variant="outline" 
          onClick={sendTestNotification}
          className="transition-all-smooth hover-scale"
        >
          <Mail className="w-4 h-4 mr-2" />
          Send Test Email
        </Button>
      </div>
    </div>
  )
} 