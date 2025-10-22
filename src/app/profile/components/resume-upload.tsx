'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import { FileText, Upload, CheckCircle, AlertCircle, Trash2, Brain, User, Mail, Phone, Briefcase, GraduationCap, Star } from 'lucide-react'
import { Profile, ParsedResumeData, ProfileUpdateData } from '@/lib/hooks/useProfile'

interface ResumeUploadProps {
  profile: Profile | null
  uploadResume: (file: File) => Promise<{
    message: string;
    resumeText: string;
    parsedData?: ParsedResumeData;
    profile: Profile;
  }>
  updateProfile: (data: ProfileUpdateData) => Promise<void>
  loading: boolean
}

export default function ResumeUpload({ profile, uploadResume, updateProfile, loading }: ResumeUploadProps) {
  const [dragOver, setDragOver] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [parsedData, setParsedData] = useState<ParsedResumeData | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = async (file: File) => {
    setError('')
    setSuccess(false)
    setParsedData(null)

    try {
      const result = await uploadResume(file)
      setSuccess(true)
      
      // Store parsed data from the API response
      if (result.parsedData) {
        setParsedData(result.parsedData)
      }
      
      setTimeout(() => setSuccess(false), 10000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload resume')
      setParsedData(null)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }

  const handleRemoveResume = async () => {
    setError('')
    try {
      await updateProfile({ resume_text: '' })
      setSuccess(true)
      setParsedData(null)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove resume')
    }
  }

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 80) return 'text-green-600 bg-green-100'
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const getConfidenceLabel = (confidence: number): string => {
    if (confidence >= 80) return 'High Quality'
    if (confidence >= 60) return 'Good Quality'
    return 'Basic Quality'
  }

  const hasResume = profile?.resume_text && profile.resume_text.length > 0

  return (
    <div className="space-y-6">
      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Resume uploaded and parsed successfully! {parsedData && parsedData.autoUpdatedFields.skillsAdded > 0 && 
              `Automatically added ${parsedData.autoUpdatedFields.skillsAdded} skills to your profile.`}
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Parsed Data Results */}
      {parsedData && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Brain className="h-5 w-5" />
              AI Parsing Results
              <Badge className={`ml-auto ${getConfidenceColor(parsedData.confidence)}`}>
                {getConfidenceLabel(parsedData.confidence)} ({parsedData.confidence}%)
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Extracted Personal Info */}
              {(parsedData.extractedInfo.name || parsedData.extractedInfo.email || parsedData.extractedInfo.phone) && (
                <div className="space-y-2">
                  <h4 className="font-medium text-blue-900 flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Personal Information
                  </h4>
                  <div className="space-y-1 text-sm">
                    {parsedData.extractedInfo.name && (
                      <div className="flex items-center gap-2">
                        <span className="text-blue-700">Name:</span>
                        <span className="font-medium">{parsedData.extractedInfo.name}</span>
                        {parsedData.autoUpdatedFields.name && (
                          <Badge variant="outline" className="text-xs">Auto-filled</Badge>
                        )}
                      </div>
                    )}
                    {parsedData.extractedInfo.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-3 w-3" />
                        <span className="text-blue-700">Email:</span>
                        <span className="font-medium">{parsedData.extractedInfo.email}</span>
                      </div>
                    )}
                    {parsedData.extractedInfo.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-3 w-3" />
                        <span className="text-blue-700">Phone:</span>
                        <span className="font-medium">{parsedData.extractedInfo.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Word Count and Stats */}
              <div className="space-y-2">
                <h4 className="font-medium text-blue-900 flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  Document Stats
                </h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700">Word Count:</span>
                    <span className="font-medium">{parsedData.wordCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Skills Found:</span>
                    <span className="font-medium">{parsedData.extractedInfo.skills.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Experience Items:</span>
                    <span className="font-medium">{parsedData.extractedInfo.experience.length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Extracted Skills */}
            {parsedData.extractedInfo.skills.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-blue-900">Detected Skills</h4>
                <div className="flex flex-wrap gap-1">
                                     {parsedData.extractedInfo.skills.slice(0, 10).map((skill: string) => (
                    <Badge key={skill} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {parsedData.extractedInfo.skills.length > 10 && (
                    <Badge variant="outline" className="text-xs">
                      +{parsedData.extractedInfo.skills.length - 10} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Experience Preview */}
            {parsedData.extractedInfo.experience.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-blue-900 flex items-center gap-1">
                  <Briefcase className="h-4 w-4" />
                  Work Experience
                </h4>
                <div className="space-y-2">
                                     {parsedData.extractedInfo.experience.slice(0, 2).map((exp: { title?: string; company?: string; duration?: string }, index: number) => (
                    <div key={index} className="text-sm border-l-2 border-blue-200 pl-3">
                      {exp.title && <div className="font-medium">{exp.title}</div>}
                      {exp.company && <div className="text-blue-700">{exp.company}</div>}
                      {exp.duration && <div className="text-xs text-blue-600">{exp.duration}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education Preview */}
            {parsedData.extractedInfo.education.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-blue-900 flex items-center gap-1">
                  <GraduationCap className="h-4 w-4" />
                  Education
                </h4>
                <div className="space-y-1">
                                     {parsedData.extractedInfo.education.slice(0, 2).map((edu: { degree?: string; institution?: string; year?: string }, index: number) => (
                    <div key={index} className="text-sm">
                      <div className="font-medium">{edu.degree}</div>
                      {edu.year && <div className="text-xs text-blue-600">{edu.year}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Current Resume Status */}
      {hasResume ? (
        <Card className="border-green-200 bg-green-50 pt-6">
          <CardContent >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileText className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-green-900">Resume uploaded</p>
                  <p className="text-sm text-green-700">
                    {profile.resume_text?.length || 0} characters • Ready for AI tailoring
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-green-700 border-green-300">
                  Active
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveResume}
                  disabled={loading}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-4">
          <FileText className="h-12 w-12 text-neutral-400 mx-auto mb-3" />
          <p className="text-neutral-600 mb-1">No resume uploaded</p>
          <p className="text-sm text-neutral-500">
            Upload your resume to enable AI-powered job matching
          </p>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragOver
            ? 'border-primary-400 bg-primary-50'
            : 'border-neutral-300 hover:border-neutral-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <Upload className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
        <div className="space-y-2">
          <p className="text-lg font-medium text-neutral-900">
            {hasResume ? 'Replace your resume' : 'Upload your resume'}
          </p>
          <p className="text-sm text-neutral-600">
            Drag and drop your file here, or click to browse
          </p>
          <p className="text-xs text-neutral-500">
            Supports PDF, DOCX, TXT, and LaTeX files (max 10MB)
          </p>
        </div>
        
        <div className="mt-6">
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="mx-auto"
          >
            {loading ? 'Processing...' : 'Choose File'}
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.tex"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Enhanced Features Info */}
      <Card className="bg-neutral-50">
        <CardContent>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Star className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-neutral-900 mb-2">Enhanced Resume Parsing</h3>
              <ul className="text-sm text-neutral-600 space-y-1">
                <li>• AI-powered text extraction from PDF, DOCX, and LaTeX files</li>
                <li>• Automatic skill detection and profile enhancement</li>
                <li>• Contact information and experience extraction</li>
                <li>• Quality assessment and parsing confidence score</li>
                <li>• Seamless integration with job matching algorithms</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resume Preview */}
      {hasResume && (
        <Card>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-neutral-900">Resume Preview</h3>
              <Badge variant="outline" className="text-xs">
                {profile.resume_text?.length || 0} characters
              </Badge>
            </div>
            <div className="bg-neutral-50 rounded-lg p-4 max-h-64 overflow-y-auto">
              <pre className="text-sm text-neutral-700 whitespace-pre-wrap font-mono">
                {profile.resume_text?.substring(0, 1000) || ''}
                {(profile.resume_text?.length || 0) > 1000 && '...'}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 