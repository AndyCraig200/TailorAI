# TailorAI Components Library

> **Component Library**: shadcn/ui v4  
> **Design System**: TailorAI Design System v1.0.0  
> **Framework**: Next.js 14 + React + TypeScript

This document outlines all the UI components required for the TailorAI job application platform, organized by feature area and use case.

---

## 🎯 Component Overview by Feature

### Core Features & Required Components

| Feature | Primary Components | Supporting Components |
|---------|-------------------|----------------------|
| **Authentication** | Form, Input, Button | Card, Alert |
| **Job Discovery** | Card, Badge, Pagination | Skeleton, Avatar, Select |
| **Application Tracking** | Table, Badge, Progress | Tabs, Dialog |
| **Profile Management** | Form, Textarea, Input | Avatar, Alert, Dialog |
| **Job Applications** | Dialog, Form, Textarea | Button, Select, Progress |

---

## 📋 Component Categories

### 1. Form & Input Components

#### **Button** - Primary Actions & Navigation
```tsx
// Primary button for main actions (Apply, Save, Submit)
<Button variant="default" size="default">
  Apply to Job
</Button>

// Secondary button for alternative actions
<Button variant="outline" size="default">
  Save for Later
</Button>

// Ghost button for subtle actions
<Button variant="ghost" size="sm">
  View Details
</Button>
```

**TailorAI Use Cases:**
- Job application submissions
- Profile save actions
- Navigation between dashboard sections
- Tailor resume actions

---

#### **Input** - Text Input Fields
```tsx
// Search jobs
<Input 
  type="text" 
  placeholder="Search jobs by title, company, or keywords..." 
  className="w-full"
/>

// User profile fields
<Input 
  type="email" 
  placeholder="Enter your email address" 
/>
```

**TailorAI Use Cases:**
- Job search functionality
- User profile information
- Login/registration forms
- Filter inputs

---

#### **Form** - Structured Form Management
```tsx
// Complete form structure with validation
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="skills"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Skills</FormLabel>
          <FormControl>
            <Input placeholder="e.g. JavaScript, React, Node.js" {...field} />
          </FormControl>
          <FormDescription>
            Enter your technical skills separated by commas
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
    <Button type="submit">Save Profile</Button>
  </form>
</Form>
```

**TailorAI Use Cases:**
- User registration and profile setup
- Job application forms
- Resume editing interface
- Search filters

---

#### **Textarea** - Multi-line Text Input
```tsx
// Resume text input
<Textarea 
  placeholder="Paste your resume content here..." 
  rows={10}
  className="min-h-[200px]"
/>

// Cover letter generation
<Textarea 
  placeholder="Generated cover letter will appear here..." 
  rows={8}
  readOnly
/>
```

**TailorAI Use Cases:**
- Resume text input and editing
- Cover letter display and editing
- Job notes and comments
- Application additional information

---

#### **Select** - Dropdown Selections
```tsx
// Location filter
<Select>
  <SelectTrigger className="w-[200px]">
    <SelectValue placeholder="Select location" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="remote">Remote</SelectItem>
    <SelectItem value="nyc">New York City</SelectItem>
    <SelectItem value="sf">San Francisco</SelectItem>
    <SelectItem value="la">Los Angeles</SelectItem>
  </SelectContent>
</Select>

// Salary range filter
<Select>
  <SelectTrigger>
    <SelectValue placeholder="Salary Range" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="0-50k">$0 - $50,000</SelectItem>
    <SelectItem value="50k-100k">$50,000 - $100,000</SelectItem>
    <SelectItem value="100k-150k">$100,000 - $150,000</SelectItem>
    <SelectItem value="150k+">$150,000+</SelectItem>
  </SelectContent>
</Select>
```

**TailorAI Use Cases:**
- Job filtering (location, salary, type)
- Application status updates
- Profile settings (experience level, job preferences)

---

### 2. Display & Layout Components

#### **Card** - Content Containers
```tsx
// Job listing card
<Card className="hover:shadow-lg transition-shadow">
  <CardHeader>
    <div className="flex justify-between items-start">
      <CardTitle>Senior Frontend Developer</CardTitle>
      <Badge variant="default">New</Badge>
    </div>
    <CardDescription>
      TechCorp Inc. • San Francisco, CA • $120k - $150k
    </CardDescription>
  </CardHeader>
  <CardContent>
    <p className="text-sm text-muted-foreground line-clamp-3">
      We're looking for a senior frontend developer to join our team...
    </p>
    <div className="flex flex-wrap gap-2 mt-3">
      <Badge variant="secondary">React</Badge>
      <Badge variant="secondary">TypeScript</Badge>
      <Badge variant="secondary">Next.js</Badge>
    </div>
  </CardContent>
  <CardFooter className="flex justify-between">
    <div className="flex items-center gap-2">
      <Badge variant="outline" className="text-green-600">
        95% Match
      </Badge>
    </div>
    <div className="flex gap-2">
      <Button variant="outline" size="sm">Save</Button>
      <Button size="sm">Apply</Button>
    </div>
  </CardFooter>
</Card>
```

**TailorAI Use Cases:**
- Job listing displays
- Application status cards
- Profile information sections
- Dashboard summary cards

---

#### **Badge** - Status Indicators
```tsx
// Application status badges
<Badge variant="default">Applied</Badge>
<Badge variant="secondary">Saved</Badge>
<Badge className="bg-yellow-100 text-yellow-800">Interview</Badge>
<Badge className="bg-green-100 text-green-800">Offer</Badge>
<Badge variant="destructive">Rejected</Badge>

// Job match score
<Badge variant="outline" className="text-green-600 border-green-300">
  98% Match
</Badge>

// Skill tags
<Badge variant="secondary">JavaScript</Badge>
<Badge variant="secondary">React</Badge>
<Badge variant="secondary">Node.js</Badge>
```

**TailorAI Use Cases:**
- Application status tracking
- Job match percentage display
- Skill tags on profiles and jobs
- Priority indicators

---

#### **Table** - Application Tracking
```tsx
// Application tracker table
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Company</TableHead>
      <TableHead>Position</TableHead>
      <TableHead>Status</TableHead>
      <TableHead>Applied Date</TableHead>
      <TableHead>Match Score</TableHead>
      <TableHead>Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell className="font-medium">Google</TableCell>
      <TableCell>Senior Frontend Engineer</TableCell>
      <TableCell>
        <Badge className="bg-yellow-100 text-yellow-800">Interview</Badge>
      </TableCell>
      <TableCell>2024-01-15</TableCell>
      <TableCell>
        <Badge variant="outline" className="text-green-600">94%</Badge>
      </TableCell>
      <TableCell>
        <Button variant="ghost" size="sm">View</Button>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>
```

**TailorAI Use Cases:**
- Application tracking dashboard
- Job search results
- Saved jobs management
- Interview scheduling overview

---

### 3. Navigation & Organization

#### **Tabs** - Content Organization
```tsx
// Dashboard navigation tabs
<Tabs defaultValue="recommendations" className="w-full">
  <TabsList className="grid w-full grid-cols-4">
    <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
    <TabsTrigger value="applications">Applications</TabsTrigger>
    <TabsTrigger value="saved">Saved Jobs</TabsTrigger>
    <TabsTrigger value="profile">Profile</TabsTrigger>
  </TabsList>
  
  <TabsContent value="recommendations" className="space-y-4">
    {/* Job recommendations content */}
  </TabsContent>
  
  <TabsContent value="applications" className="space-y-4">
    {/* Application tracker content */}
  </TabsContent>
  
  <TabsContent value="saved" className="space-y-4">
    {/* Saved jobs content */}
  </TabsContent>
  
  <TabsContent value="profile" className="space-y-4">
    {/* Profile management content */}
  </TabsContent>
</Tabs>
```

**TailorAI Use Cases:**
- Main dashboard navigation
- Profile editing sections
- Job application steps
- Settings organization

---

#### **Pagination** - Large Data Sets
```tsx
// Job search results pagination
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="#" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#" isActive>1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">3</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

**TailorAI Use Cases:**
- Job search results navigation
- Application history browsing
- Saved jobs pagination

---

### 4. Interactive & Modal Components

#### **Dialog** - Modal Interactions
```tsx
// Job application dialog
<Dialog>
  <DialogTrigger asChild>
    <Button>Apply to Job</Button>
  </DialogTrigger>
  <DialogContent className="sm:max-w-[600px]">
    <DialogHeader>
      <DialogTitle>Apply to Senior Frontend Developer</DialogTitle>
      <DialogDescription>
        Complete your application for this position at TechCorp Inc.
      </DialogDescription>
    </DialogHeader>
    
    <div className="grid gap-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="tailored-resume">Tailored Resume</Label>
        <Textarea 
          id="tailored-resume"
          placeholder="Your AI-tailored resume will appear here..."
          rows={6}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="cover-letter">Cover Letter</Label>
        <Textarea 
          id="cover-letter"
          placeholder="Generated cover letter..."
          rows={4}
        />
      </div>
    </div>
    
    <DialogFooter>
      <Button variant="outline">Save as Draft</Button>
      <Button type="submit">Submit Application</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**TailorAI Use Cases:**
- Job application submission
- Resume tailoring interface
- Profile editing modals
- Job details expanded view

---

#### **Alert** - System Messages
```tsx
// Success message
<Alert>
  <CheckCircleIcon className="h-4 w-4" />
  <AlertTitle>Application Submitted!</AlertTitle>
  <AlertDescription>
    Your application for Senior Frontend Developer at TechCorp has been submitted successfully.
  </AlertDescription>
</Alert>

// Error message
<Alert variant="destructive">
  <AlertCircleIcon className="h-4 w-4" />
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>
    Failed to save your profile. Please check your connection and try again.
  </AlertDescription>
</Alert>
```

**TailorAI Use Cases:**
- Application submission confirmations
- Error handling and validation
- System status notifications
- AI processing updates

---

### 5. Utility & Feedback Components

#### **Avatar** - User Profiles
```tsx
// User profile avatar
<Avatar className="h-12 w-12">
  <AvatarImage src="/profile-picture.jpg" alt="User" />
  <AvatarFallback>JD</AvatarFallback>
</Avatar>

// Company logo in job listings
<Avatar className="h-10 w-10">
  <AvatarImage src="/company-logo.png" alt="Company" />
  <AvatarFallback>TC</AvatarFallback>
</Avatar>
```

**TailorAI Use Cases:**
- User profile display
- Company logos in job listings
- Application tracking visual indicators

---

#### **Skeleton** - Loading States
```tsx
// Job card loading skeleton
<Card>
  <CardHeader>
    <Skeleton className="h-4 w-[250px]" />
    <Skeleton className="h-4 w-[200px]" />
  </CardHeader>
  <CardContent>
    <div className="space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-[90%]" />
      <Skeleton className="h-4 w-[80%]" />
    </div>
  </CardContent>
</Card>

// Table loading skeleton
<TableRow>
  <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
  <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
  <TableCell><Skeleton className="h-6 w-[80px]" /></TableCell>
  <TableCell><Skeleton className="h-4 w-[90px]" /></TableCell>
</TableRow>
```

**TailorAI Use Cases:**
- Job search loading states
- AI resume tailoring processing
- Dashboard data loading
- Application submission processing

---

#### **Progress** - Process Indicators
```tsx
// Application progress
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span>Application Progress</span>
    <span>75%</span>
  </div>
  <Progress value={75} className="w-full" />
</div>

// Profile completion
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span>Profile Completion</span>
    <span>60%</span>
  </div>
  <Progress value={60} className="w-full" />
</div>
```

**TailorAI Use Cases:**
- Application completion tracking
- Profile setup progress
- AI processing status
- Match score visualization

---

## 🎨 Design System Integration

### Color Variants Mapping

| Component | TailorAI Usage | Design System Color |
|-----------|----------------|-------------------|
| **Primary Button** | Main actions (Apply, Save) | `primary-600` |
| **Success Badge** | Application accepted | `success-100/800` |
| **Warning Badge** | Interview scheduled | `warning-100/800` |
| **Error Badge** | Application rejected | `error-100/800` |
| **Info Badge** | New job posted | `info-100/800` |

### Typography Integration

```tsx
// Using design system typography
<CardTitle className="font-display font-semibold text-lg">
  Senior Frontend Developer
</CardTitle>

<CardDescription className="font-sans text-sm text-muted-foreground">
  TechCorp Inc. • San Francisco, CA
</CardDescription>
```

### Spacing & Layout

```tsx
// Using design system spacing tokens
<div className="space-y-6 p-6"> {/* spacing-6 from design system */}
  <Card className="rounded-xl shadow-sm"> {/* borderRadius-xl */}
    <CardContent className="p-6"> {/* spacing-6 */}
      {/* Content */}
    </CardContent>
  </Card>
</div>
```

---

## 🛠️ Implementation Priority

### Phase 1 - Core Components (Week 1-2)
1. **Button** - Primary actions
2. **Card** - Job listings
3. **Input** - Search and forms
4. **Badge** - Status indicators

### Phase 2 - Forms & Data (Week 3-4)
1. **Form** - User onboarding
2. **Table** - Application tracking
3. **Dialog** - Application modals
4. **Textarea** - Resume editing

### Phase 3 - Enhanced UX (Week 5-6)
1. **Tabs** - Dashboard navigation
2. **Progress** - Process indicators
3. **Skeleton** - Loading states
4. **Alert** - System feedback

### Phase 4 - Polish & Optimization (Week 7+)
1. **Avatar** - Profile enhancement
2. **Pagination** - Large datasets
3. **Select** - Advanced filtering
4. Fine-tuning and optimization

---

## 📦 Installation & Setup

```bash
# Install shadcn/ui components
npx shadcn@latest add button card input badge form table dialog select textarea alert avatar tabs skeleton progress pagination

# Install required dependencies
npm install @radix-ui/react-avatar @radix-ui/react-dialog @radix-ui/react-select
npm install @radix-ui/react-tabs @radix-ui/react-progress
npm install react-hook-form class-variance-authority lucide-react
```

---

## 🎯 Usage Guidelines

### Consistency Rules
1. **Always use design system colors** for component variants
2. **Maintain consistent spacing** using design system tokens
3. **Follow naming conventions** for data-slot attributes
4. **Use semantic HTML** for accessibility

### Performance Best Practices
1. **Lazy load** Dialog and heavy components
2. **Use Skeleton** for loading states
3. **Implement virtual scrolling** for large tables
4. **Optimize Badge** rendering for large lists

### Accessibility Standards
1. **Include proper ARIA labels** for all interactive elements
2. **Ensure keyboard navigation** works for all components
3. **Maintain color contrast** ratios per WCAG guidelines
4. **Provide screen reader support** for status updates

---

This component library provides everything needed to build the TailorAI platform with a consistent, professional, and user-friendly interface that aligns perfectly with the design system and project requirements. 