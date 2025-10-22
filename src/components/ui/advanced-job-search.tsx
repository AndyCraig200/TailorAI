'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Search, Filter, ChevronDown, X, DollarSign, Calendar, MapPin, Building2, Tag } from 'lucide-react'

export interface SearchFilters {
  search: string
  location: string
  company: string
  salaryMin?: number
  salaryMax?: number
  dateFrom?: string
  dateTo?: string
  skills: string[]
  sortBy: 'posted_date' | 'salary_min' | 'salary_max' | 'title' | 'company' | 'created_at'
  sortOrder: 'asc' | 'desc'
}

interface AdvancedJobSearchProps {
  filters: SearchFilters
  onFiltersChange: (filters: SearchFilters) => void
  onSearch: () => void
  loading?: boolean
}

export default function AdvancedJobSearch({ 
  filters, 
  onFiltersChange, 
  onSearch, 
  loading = false 
}: AdvancedJobSearchProps) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)
  const [skillInput, setSkillInput] = useState('')

  // Popular skills suggestions
  const popularSkills = [
    'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java',
    'AWS', 'Docker', 'PostgreSQL', 'MongoDB', 'Git', 'CSS', 'HTML',
    'Next.js', 'Vue.js', 'Angular', 'Express', 'GraphQL', 'REST API'
  ]

  // Popular companies for quick filtering
  const popularCompanies = [
    'Google', 'Microsoft', 'Apple', 'Amazon', 'Meta', 'Netflix',
    'Uber', 'Airbnb', 'Spotify', 'Tesla', 'Salesforce', 'Adobe'
  ]

  // Popular locations
  const popularLocations = [
    'Remote', 'New York, NY', 'San Francisco, CA', 'Los Angeles, CA',
    'Seattle, WA', 'Austin, TX', 'Chicago, IL', 'Boston, MA', 'London, UK'
  ]

  const updateFilters = (updates: Partial<SearchFilters>) => {
    onFiltersChange({ ...filters, ...updates })
  }

  const addSkill = (skill: string) => {
    if (skill && !filters.skills.includes(skill)) {
      updateFilters({ skills: [...filters.skills, skill] })
    }
    setSkillInput('')
  }

  const removeSkill = (skillToRemove: string) => {
    updateFilters({ skills: filters.skills.filter(skill => skill !== skillToRemove) })
  }

  const clearAllFilters = () => {
    onFiltersChange({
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
  }

  const hasActiveFilters = filters.search || filters.location || filters.company || 
    filters.salaryMin || filters.salaryMax || filters.dateFrom || filters.dateTo || 
    filters.skills.length > 0

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Job Search
          </CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              <X className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Basic Search */}
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Search jobs, companies, skills..."
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              className="w-full"
            />
          </div>
          <Button onClick={onSearch} disabled={loading}>
            <Search className="h-4 w-4 mr-2" />
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2">
          <Select value={filters.location || "all"} onValueChange={(value) => updateFilters({ location: value === "all" ? "" : value })}>
            <SelectTrigger className="w-48">
              <MapPin className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {popularLocations.map(location => (
                <SelectItem key={location} value={location.toLowerCase().replace(/[^a-z0-9]/g, '-')}>
                  {location}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.sortBy} onValueChange={(value: any) => updateFilters({ sortBy: value })}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="posted_date">Date Posted</SelectItem>
              <SelectItem value="salary_max">Salary (High)</SelectItem>
              <SelectItem value="salary_min">Salary (Low)</SelectItem>
              <SelectItem value="title">Job Title</SelectItem>
              <SelectItem value="company">Company</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.sortOrder} onValueChange={(value: any) => updateFilters({ sortOrder: value })}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Desc</SelectItem>
              <SelectItem value="asc">Asc</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Advanced Filters */}
        <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between">
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Advanced Filters
              </span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isAdvancedOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="space-y-4 pt-4">
            {/* Company Filter */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Company
              </Label>
              <div className="flex gap-2">
                <Select value={filters.company || "all"} onValueChange={(value) => updateFilters({ company: value === "all" ? "" : value })}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select or search company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Companies</SelectItem>
                    {popularCompanies.map(company => (
                      <SelectItem key={company} value={company.toLowerCase()}>
                        {company}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Salary Range */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Salary Range
              </Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Input
                    type="number"
                    placeholder="Min salary"
                    value={filters.salaryMin || ''}
                    onChange={(e) => updateFilters({ 
                      salaryMin: e.target.value ? parseInt(e.target.value) : undefined 
                    })}
                  />
                </div>
                <div>
                  <Input
                    type="number"
                    placeholder="Max salary"
                    value={filters.salaryMax || ''}
                    onChange={(e) => updateFilters({ 
                      salaryMax: e.target.value ? parseInt(e.target.value) : undefined 
                    })}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => updateFilters({ salaryMin: 50000, salaryMax: 100000 })}
                >
                  $50K-$100K
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => updateFilters({ salaryMin: 100000, salaryMax: 150000 })}
                >
                  $100K-$150K
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => updateFilters({ salaryMin: 150000, salaryMax: 200000 })}
                >
                  $150K-$200K
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => updateFilters({ salaryMin: 200000 })}
                >
                  $200K+
                </Button>
              </div>
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Posted Date Range
              </Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Input
                    type="date"
                    value={filters.dateFrom || ''}
                    onChange={(e) => updateFilters({ dateFrom: e.target.value || undefined })}
                  />
                </div>
                <div>
                  <Input
                    type="date"
                    value={filters.dateTo || ''}
                    onChange={(e) => updateFilters({ dateTo: e.target.value || undefined })}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1 text-xs">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    const today = new Date()
                    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
                    updateFilters({ 
                      dateFrom: lastWeek.toISOString().split('T')[0],
                      dateTo: today.toISOString().split('T')[0]
                    })
                  }}
                >
                  Last Week
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    const today = new Date()
                    const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
                    updateFilters({ 
                      dateFrom: lastMonth.toISOString().split('T')[0],
                      dateTo: today.toISOString().split('T')[0]
                    })
                  }}
                >
                  Last Month
                </Button>
              </div>
            </div>

            {/* Skills Filter */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Required Skills
              </Label>
              
              {/* Skills Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Add skill (e.g., React, Python)..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkill(skillInput)
                    }
                  }}
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => addSkill(skillInput)}
                  disabled={!skillInput}
                >
                  Add
                </Button>
              </div>

              {/* Popular Skills */}
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Popular skills:</p>
                <div className="flex flex-wrap gap-1">
                  {popularSkills.filter(skill => !filters.skills.includes(skill)).map(skill => (
                    <Button
                      key={skill}
                      variant="outline"
                      size="sm"
                      onClick={() => addSkill(skill)}
                      className="h-7 text-xs"
                    >
                      + {skill}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Selected Skills */}
              {filters.skills.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Selected skills:</p>
                  <div className="flex flex-wrap gap-1">
                    {filters.skills.map(skill => (
                      <Badge key={skill} variant="secondary" className="flex items-center gap-1">
                        {skill}
                        <X 
                          className="h-3 w-3 cursor-pointer" 
                          onClick={() => removeSkill(skill)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="pt-2 border-t">
            <p className="text-sm text-muted-foreground mb-2">Active filters:</p>
            <div className="flex flex-wrap gap-1">
              {filters.search && (
                <Badge variant="outline">Search: "{filters.search}"</Badge>
              )}
              {filters.location && (
                <Badge variant="outline">Location: {filters.location}</Badge>
              )}
              {filters.company && (
                <Badge variant="outline">Company: {filters.company}</Badge>
              )}
              {filters.salaryMin && (
                <Badge variant="outline">Min: ${filters.salaryMin.toLocaleString()}</Badge>
              )}
              {filters.salaryMax && (
                <Badge variant="outline">Max: ${filters.salaryMax.toLocaleString()}</Badge>
              )}
              {filters.skills.length > 0 && (
                <Badge variant="outline">Skills: {filters.skills.length}</Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}