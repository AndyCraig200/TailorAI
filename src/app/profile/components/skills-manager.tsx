'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { X, Plus, CheckCircle } from 'lucide-react'
import { Profile, ProfileUpdateData } from '@/lib/hooks/useProfile'

interface SkillsManagerProps {
  profile: Profile | null
  updateProfile: (data: ProfileUpdateData) => Promise<void>
  loading: boolean
}

const POPULAR_SKILLS = [
  'React', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'Java',
  'HTML', 'CSS', 'Next.js', 'Express.js', 'PostgreSQL', 'MongoDB',
  'AWS', 'Docker', 'Git', 'Redux', 'Vue.js', 'Angular', 'Go', 'Rust'
]

export default function SkillsManager({ profile, updateProfile, loading }: SkillsManagerProps) {
  const [newSkill, setNewSkill] = useState('')
  const [skills, setSkills] = useState<string[]>(profile?.skills || [])
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleAddSkill = () => {
    const skill = newSkill.trim()
    if (skill && !skills.includes(skill)) {
      const updatedSkills = [...skills, skill]
      setSkills(updatedSkills)
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (skillToRemove: string) => {
    const updatedSkills = skills.filter(skill => skill !== skillToRemove)
    setSkills(updatedSkills)
  }

  const handleAddPopularSkill = (skill: string) => {
    if (!skills.includes(skill)) {
      const updatedSkills = [...skills, skill]
      setSkills(updatedSkills)
    }
  }

  const handleSaveSkills = async () => {
    setError('')
    setSuccess(false)

    try {
      await updateProfile({ skills })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update skills')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddSkill()
    }
  }

  const hasChanges = JSON.stringify(skills) !== JSON.stringify(profile?.skills || [])

  return (
    <div className="space-y-6">
      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Skills updated successfully!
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

      {/* Add New Skill */}
      <div className="space-y-3">
        <h3 className="font-medium text-neutral-900">Add Skills</h3>
        <div className="flex gap-2">
          <Input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter a skill (e.g., React, Python, AWS)"
            className="flex-1"
          />
          <Button
            type="button"
            onClick={handleAddSkill}
            disabled={!newSkill.trim() || skills.includes(newSkill.trim())}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Current Skills */}
      {skills.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-medium text-neutral-900">Your Skills</h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="px-3 py-1 text-sm flex items-center gap-2"
              >
                {skill}
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-neutral-500 hover:text-red-600 ml-1"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Popular Skills */}
      <div className="space-y-3">
        <h3 className="font-medium text-neutral-900">Popular Skills</h3>
        <p className="text-sm text-neutral-600">
          Click to add popular skills to your profile
        </p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_SKILLS.map((skill) => (
            <Badge
              key={skill}
              variant={skills.includes(skill) ? "default" : "outline"}
              className={`px-3 py-1 text-sm cursor-pointer transition-colors ${
                skills.includes(skill)
                  ? 'bg-primary-100 text-primary-800 cursor-default'
                  : 'hover:bg-neutral-100'
              }`}
              onClick={() => !skills.includes(skill) && handleAddPopularSkill(skill)}
            >
              {skill}
              {skills.includes(skill) && (
                <CheckCircle className="h-3 w-3 ml-1" />
              )}
            </Badge>
          ))}
        </div>
      </div>

      {/* Save Button */}
      {hasChanges && (
        <div className="flex justify-end pt-4 border-t">
          <Button
            onClick={handleSaveSkills}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Skills'}
          </Button>
        </div>
      )}

      {skills.length === 0 && (
        <div className="text-center py-8 text-neutral-500">
          <p>No skills added yet</p>
          <p className="text-sm">Add your technical skills to improve job recommendations</p>
        </div>
      )}
    </div>
  )
} 