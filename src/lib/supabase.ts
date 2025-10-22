import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          password_hash: string | null
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          password_hash?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          password_hash?: string | null
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          user_id: string
          name: string | null
          title: string | null
          skills: string[] | null
          location: string | null
          target_salary: number | null
          resume_text: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name?: string | null
          title?: string | null
          skills?: string[] | null
          location?: string | null
          target_salary?: number | null
          resume_text?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string | null
          title?: string | null
          skills?: string[] | null
          location?: string | null
          target_salary?: number | null
          resume_text?: string | null
          created_at?: string
        }
      }
      jobs: {
        Row: {
          id: string
          title: string
          company: string | null
          location: string | null
          description: string | null
          requirements: string | null
          salary_min: number | null
          salary_max: number | null
          source_url: string | null
          posted_date: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          company?: string | null
          location?: string | null
          description?: string | null
          requirements?: string | null
          salary_min?: number | null
          salary_max?: number | null
          source_url?: string | null
          posted_date?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          company?: string | null
          location?: string | null
          description?: string | null
          requirements?: string | null
          salary_min?: number | null
          salary_max?: number | null
          source_url?: string | null
          posted_date?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      applications: {
        Row: {
          id: string
          user_id: string
          job_id: string | null
          status: string
          tailored_resume: string | null
          cover_letter: string | null
          notes: string | null
          applied_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          job_id?: string | null
          status?: string
          tailored_resume?: string | null
          cover_letter?: string | null
          notes?: string | null
          applied_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          job_id?: string | null
          status?: string
          tailored_resume?: string | null
          cover_letter?: string | null
          notes?: string | null
          applied_at?: string | null
          created_at?: string
        }
      }
    }
  }
} 