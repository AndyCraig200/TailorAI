'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, DollarSign, MapPin, Briefcase } from 'lucide-react'
import { Profile, ProfileUpdateData } from '@/lib/hooks/useProfile'

interface JobPreferencesProps {
  profile: Profile | null
  updateProfile: (data: ProfileUpdateData) => Promise<void>
  loading: boolean
}

export default function JobPreferences({ profile, updateProfile, loading }: JobPreferencesProps) {
  const [formData, setFormData] = useState({
    target_salary: profile?.target_salary || '',
    location: profile?.location || '',
  })
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    try {
      await updateProfile({
        target_salary: formData.target_salary ? Number(formData.target_salary) : undefined,
        location: formData.location || undefined,
      })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update preferences')
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary)
  }

  return (
    <div className="space-y-6">
      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Job preferences updated successfully!
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Current Preferences Summary */}
      {(profile?.target_salary || profile?.location) && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent>
            <h3 className="font-medium text-blue-900 mb-3">Current Preferences</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {profile.target_salary && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-700">Target Salary</p>
                    <p className="font-medium text-blue-900">
                      {formatSalary(profile.target_salary)}
                    </p>
                  </div>
                </div>
              )}
              
              {profile.location && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <MapPin className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-700">Preferred Location</p>
                    <p className="font-medium text-blue-900">{profile.location}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Salary Expectations */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-neutral-600" />
            <h3 className="font-medium text-neutral-900">Salary Expectations</h3>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="target_salary">Target Annual Salary (USD)</Label>
            <Input
              id="target_salary"
              type="number"
              value={formData.target_salary}
              onChange={(e) => handleChange('target_salary', e.target.value)}
              placeholder="e.g., 120000"
              min="0"
              step="1000"
            />
            <p className="text-sm text-neutral-600">
              This helps us match you with jobs in your desired salary range
            </p>
          </div>

          {/* Salary Guide */}
          <div className="bg-neutral-50 rounded-lg p-4">
            <h4 className="font-medium text-neutral-900 mb-2">Salary Guide</h4>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Junior Developer:</span>
                <span className="font-medium">$60,000 - $90,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Mid-Level Developer:</span>
                <span className="font-medium">$90,000 - $130,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Senior Developer:</span>
                <span className="font-medium">$130,000 - $180,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Lead/Principal:</span>
                <span className="font-medium">$180,000 - $250,000+</span>
              </div>
            </div>
          </div>
        </div>

        {/* Location Preferences */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-neutral-600" />
            <h3 className="font-medium text-neutral-900">Location Preferences</h3>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="location">Preferred Work Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g., San Francisco, CA or Remote"
            />
            <p className="text-sm text-neutral-600">
                             Enter your preferred city, state, or &quot;Remote&quot; for remote work
            </p>
          </div>

          {/* Common Locations */}
          <div className="bg-neutral-50 rounded-lg p-4">
            <h4 className="font-medium text-neutral-900 mb-2">Popular Locations</h4>
            <div className="flex flex-wrap gap-2">
              {[
                'Remote',
                'San Francisco, CA',
                'New York, NY',
                'Seattle, WA',
                'Austin, TX',
                'Boston, MA',
                'Los Angeles, CA',
                'Chicago, IL'
              ].map((location) => (
                <button
                  key={location}
                  type="button"
                  onClick={() => handleChange('location', location)}
                  className="px-3 py-1 bg-white border border-neutral-200 rounded-md text-sm hover:bg-neutral-100 transition-colors"
                >
                  {location}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4 border-t">
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </form>

      {/* Tips */}
      <Card className="bg-neutral-50">
        <CardContent>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Briefcase className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-neutral-900 mb-2">Optimization Tips</h3>
              <ul className="text-sm text-neutral-600 space-y-1">
                <li>• Set a realistic salary range based on your experience and skills</li>
                <li>• Consider remote work to expand your job opportunities</li>
                <li>• Location preferences affect job matching algorithm accuracy</li>
                <li>• Update preferences regularly as your career goals evolve</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 