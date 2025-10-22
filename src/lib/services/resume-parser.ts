// Dynamic imports to avoid bundling issues
interface PdfParseFunction {
  (buffer: Buffer): Promise<{ text: string }>;
}

interface MammothLibrary {
  extractRawText: (options: { buffer: Buffer }) => Promise<{ value: string; messages?: unknown[] }>;
}

let pdfParse: PdfParseFunction | null = null;
let mammoth: MammothLibrary | null = null;

// Lazy load libraries to avoid build-time issues
async function loadPdfParse(): Promise<PdfParseFunction> {
  if (!pdfParse) {
    try {
      const pdfParseModule = await import('pdf-parse');
      pdfParse = pdfParseModule.default;
    } catch (error) {
      console.error('Failed to load pdf-parse:', error);
      throw new Error('PDF parsing is currently unavailable. Please try uploading a text file instead.');
    }
  }
  if (!pdfParse) {
    throw new Error('PDF parser failed to initialize');
  }
  return pdfParse;
}

async function loadMammoth(): Promise<MammothLibrary> {
  if (!mammoth) {
    try {
      mammoth = await import('mammoth');
    } catch (error) {
      console.error('Failed to load mammoth:', error);
      throw new Error('DOCX parsing is currently unavailable. Please try uploading a text file instead.');
    }
  }
  if (!mammoth) {
    throw new Error('Mammoth parser failed to initialize');
  }
  return mammoth;
}

export interface ParsedResume {
  rawText: string
  cleanedText: string
  extractedData: {
    name?: string
    email?: string
    phone?: string
    skills: string[]
    experience: ExperienceItem[]
    education: EducationItem[]
    summary?: string
  }
  wordCount: number
  confidence: number
}

export interface ExperienceItem {
  title?: string
  company?: string
  duration?: string
  description?: string
}

export interface EducationItem {
  degree?: string
  institution?: string
  year?: string
}

export class ResumeParserService {
  private static skillsDatabase = [
    // Programming Languages
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin',
    // Web Technologies
    'React', 'Vue.js', 'Angular', 'Node.js', 'Express.js', 'Next.js', 'Nuxt.js', 'jQuery', 'HTML', 'CSS', 'SASS', 'LESS',
    // Frameworks & Libraries
    'Django', 'Flask', 'FastAPI', 'Spring Boot', 'Laravel', 'Rails', 'ASP.NET', 'Redux', 'MobX', 'RxJS',
    // Databases
    'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 'SQLite', 'Oracle', 'SQL Server', 'DynamoDB',
    // Cloud & DevOps
    'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'Terraform',
    // Tools & Platforms
    'Git', 'Linux', 'Unix', 'MacOS', 'Windows', 'VS Code', 'IntelliJ', 'Figma', 'Sketch', 'Photoshop',
    // Mobile
    'React Native', 'Flutter', 'iOS', 'Android', 'Xamarin',
    // Data & AI
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Scikit-learn', 'R',
    // Testing
    'Jest', 'Cypress', 'Selenium', 'Mocha', 'Chai', 'PyTest', 'JUnit', 'Testing'
  ]

  /**
   * Parse a resume file and extract text and structured data
   */
  static async parseResume(file: Buffer, mimeType: string, filename: string): Promise<ParsedResume> {
    let rawText = ''
    
    try {
      // Extract text based on file type
      switch (mimeType) {
        case 'application/pdf':
          rawText = await this.parsePDF(file)
          break
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          rawText = await this.parseDOCX(file)
          break
        case 'application/msword':
          throw new Error('Legacy DOC files are not supported. Please convert to DOCX or PDF.')
        case 'text/plain':
          rawText = file.toString('utf-8')
          break
        case 'text/latex':
        case 'application/x-latex':
          rawText = await this.parseLaTeX(file)
          break
        default:
          throw new Error(`Unsupported file type: ${mimeType}`)
      }

      // Clean and process the text
      const cleanedText = this.cleanText(rawText)
      
      // Extract structured data
      const extractedData = this.extractStructuredData(cleanedText)
      
      // Calculate confidence score
      const confidence = this.calculateConfidence(cleanedText, extractedData)
      
      return {
        rawText,
        cleanedText,
        extractedData,
        wordCount: cleanedText.split(/\s+/).length,
        confidence
      }
    } catch (error) {
      throw new Error(`Failed to parse resume: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Parse PDF files using pdf-parse with dynamic loading
   */
  private static async parsePDF(buffer: Buffer): Promise<string> {
    try {
      const pdfParser = await loadPdfParse()
      const data = await pdfParser(buffer)
      return data.text || ''
    } catch (error) {
      console.error('PDF parsing error:', error)
      // Fallback: Try basic text extraction
      try {
        const text = buffer.toString('utf-8')
        // Basic cleanup for binary PDF content
        const cleaned = text.replace(/[^\x20-\x7E\n]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
        
        if (cleaned.length < 50) {
          throw new Error('Could not extract meaningful text from PDF')
        }
        
        console.warn('Using fallback PDF extraction method')
        return cleaned
      } catch (fallbackError) {
        throw new Error('Failed to parse PDF file. The file may be corrupted, password-protected, or contain only images. Please try converting to text format.')
      }
    }
  }

  /**
   * Parse DOCX files using mammoth with dynamic loading
   */
  private static async parseDOCX(buffer: Buffer): Promise<string> {
    try {
      const mammothParser = await loadMammoth()
      const result = await mammothParser.extractRawText({ buffer })
      if (result.messages && result.messages.length > 0) {
        console.warn('DOCX parsing warnings:', result.messages)
      }
      return result.value || ''
    } catch (error) {
      console.error('DOCX parsing error:', error)
      throw new Error('Failed to parse DOCX file. The file may be corrupted or use unsupported features. Please try converting to PDF or text format.')
    }
  }

  /**
   * Parse LaTeX files (basic implementation)
   */
  private static async parseLaTeX(buffer: Buffer): Promise<string> {
    let text = buffer.toString('utf-8')
    
    // Remove LaTeX commands and formatting
    text = text
      .replace(/\\[a-zA-Z]+(\[[^\]]*\])?(\{[^}]*\})?/g, '') // Remove commands
      .replace(/\{|\}/g, '') // Remove braces
      .replace(/\$[^$]*\$/g, '') // Remove inline math
      .replace(/\$\$[^$]*\$\$/g, '') // Remove display math
      .replace(/\\[a-zA-Z]+/g, '') // Remove remaining commands
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()
    
    return text
  }

  /**
   * Clean and normalize extracted text
   */
  private static cleanText(text: string): string {
    return text
      .replace(/\r\n/g, '\n') // Normalize line endings
      .replace(/\r/g, '\n') // Normalize line endings
      .replace(/\n{3,}/g, '\n\n') // Reduce multiple newlines
      .replace(/\s{2,}/g, ' ') // Reduce multiple spaces
      .replace(/[^\x20-\x7E\n\t]/g, ' ') // Remove non-printable characters
      .trim()
  }

  /**
   * Extract structured data from cleaned text
   */
  private static extractStructuredData(text: string): ParsedResume['extractedData'] {
    const data: ParsedResume['extractedData'] = {
      skills: [],
      experience: [],
      education: []
    }

    // Extract email
    const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/)
    if (emailMatch) {
      data.email = emailMatch[0]
    }

    // Extract phone number
    const phoneMatch = text.match(/(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/)
    if (phoneMatch) {
      data.phone = phoneMatch[0]
    }

    // Extract name (heuristic: first line or line with name patterns)
    const lines = text.split('\n').filter(line => line.trim().length > 0)
    for (const line of lines.slice(0, 3)) {
      if (this.looksLikeName(line.trim())) {
        data.name = line.trim()
        break
      }
    }

    // Extract skills
    data.skills = this.extractSkills(text)

    // Extract experience
    data.experience = this.extractExperience(text)

    // Extract education
    data.education = this.extractEducation(text)

    // Extract summary/objective
    data.summary = this.extractSummary(text)

    return data
  }

  /**
   * Check if a line looks like a person's name
   */
  private static looksLikeName(line: string): boolean {
    // Heuristics for name detection
    const words = line.split(/\s+/)
    
    // Should be 2-4 words
    if (words.length < 2 || words.length > 4) return false
    
    // Each word should start with capital letter
    if (!words.every(word => /^[A-Z]/.test(word))) return false
    
    // Shouldn't contain common resume keywords
    const excludeWords = ['resume', 'cv', 'curriculum', 'vitae', 'experience', 'education', 'skills']
    if (excludeWords.some(word => line.toLowerCase().includes(word))) return false
    
    // Should only contain letters, spaces, and common name punctuation
    if (!/^[A-Za-z\s\-'.]+$/.test(line)) return false
    
    return true
  }

  /**
   * Extract skills from text using keyword matching
   */
  private static extractSkills(text: string): string[] {
    const foundSkills: string[] = []
    const textLower = text.toLowerCase()
    
    for (const skill of this.skillsDatabase) {
      const skillLower = skill.toLowerCase()
      
      // Check for exact matches or word boundaries
      const regex = new RegExp(`\\b${skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
      if (regex.test(textLower)) {
        foundSkills.push(skill)
      }
    }
    
    // Remove duplicates and sort
    return [...new Set(foundSkills)].sort()
  }

  /**
   * Extract work experience from text
   */
  private static extractExperience(text: string): ExperienceItem[] {
    const experiences: ExperienceItem[] = []
    const lines = text.split('\n')
    
    // Look for experience sections
    const experienceKeywords = ['experience', 'work history', 'employment', 'professional experience']
    let inExperienceSection = false
    let currentExperience: Partial<ExperienceItem> = {}
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim().toLowerCase()
      
      // Check if we're entering experience section
      if (experienceKeywords.some(keyword => line.includes(keyword))) {
        inExperienceSection = true
        continue
      }
      
      // Exit if we hit another major section
      if (inExperienceSection && (line.includes('education') || line.includes('skills'))) {
        inExperienceSection = false
      }
      
      if (inExperienceSection && lines[i].trim()) {
        // Try to parse job titles and companies
        const originalLine = lines[i].trim()
        
        // Pattern: "Job Title at Company" or "Job Title | Company"
        const jobMatch = originalLine.match(/^(.+?)\s+(?:at|@|\||,)\s+(.+)$/)
        if (jobMatch) {
          if (currentExperience.title) {
            experiences.push(currentExperience as ExperienceItem)
          }
          currentExperience = {
            title: jobMatch[1].trim(),
            company: jobMatch[2].trim()
          }
        }
        
        // Try to find duration patterns
        const durationMatch = originalLine.match(/(\d{4})\s*[-–]\s*(\d{4}|present|current)/i)
        if (durationMatch && currentExperience.title) {
          currentExperience.duration = durationMatch[0]
        }
      }
    }
    
    if (currentExperience.title) {
      experiences.push(currentExperience as ExperienceItem)
    }
    
    return experiences.slice(0, 5) // Limit to 5 most recent
  }

  /**
   * Extract education from text
   */
  private static extractEducation(text: string): EducationItem[] {
    const education: EducationItem[] = []
    const degreeKeywords = [
      'bachelor', 'master', 'phd', 'doctorate', 'associate', 'diploma',
      'b.s.', 'b.a.', 'm.s.', 'm.a.', 'mba', 'ph.d.'
    ]
    
    const lines = text.split('\n')
    
    for (const line of lines) {
      const lineLower = line.toLowerCase()
      
      // Check if line contains degree information
      if (degreeKeywords.some(keyword => lineLower.includes(keyword))) {
        const yearMatch = line.match(/\b(19|20)\d{2}\b/)
        const year = yearMatch ? yearMatch[0] : undefined
        
        education.push({
          degree: line.trim(),
          year
        })
      }
    }
    
    return education.slice(0, 3) // Limit to 3 entries
  }

  /**
   * Extract summary or objective
   */
  private static extractSummary(text: string): string | undefined {
    const summaryKeywords = ['summary', 'objective', 'profile', 'overview']
    const lines = text.split('\n')
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim().toLowerCase()
      
      if (summaryKeywords.some(keyword => line.includes(keyword))) {
        // Get the next few lines as summary
        const summaryLines = []
        for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
          const nextLine = lines[j].trim()
          if (nextLine && !nextLine.toLowerCase().includes('experience') && !nextLine.toLowerCase().includes('education')) {
            summaryLines.push(nextLine)
          } else {
            break
          }
        }
        
        if (summaryLines.length > 0) {
          return summaryLines.join(' ').slice(0, 300) // Limit to 300 chars
        }
      }
    }
    
    return undefined
  }

  /**
   * Calculate confidence score based on extracted data quality
   */
  private static calculateConfidence(text: string, data: ParsedResume['extractedData']): number {
    let score = 0
    
    // Base score for having text
    if (text.length > 100) score += 20
    if (text.length > 500) score += 20
    
    // Points for extracted data
    if (data.name) score += 15
    if (data.email) score += 15
    if (data.phone) score += 10
    if (data.skills.length > 0) score += 10
    if (data.skills.length > 3) score += 10
    if (data.experience.length > 0) score += 10
    if (data.education.length > 0) score += 10
    
    return Math.min(100, score)
  }
} 