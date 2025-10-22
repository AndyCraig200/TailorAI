import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { supabase } from './supabase'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        // Check if user exists in Supabase
        const { data: user, error } = await supabase
          .from('users')
          .select('*')
          .eq('email', credentials.email)
          .single()

        if (error || !user) {
          return null
        }

        // Verify password
        if (!user.password_hash) {
          return null
        }

        const isValid = await bcrypt.compare(credentials.password, user.password_hash)
        
        if (!isValid) {
          return null
        }

        // Return user object that matches NextAuth User type
        return {
          id: user.id,
          email: user.email,
          name: user.email, // We'll update this with profile data later
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session?.user && token?.id) {
        session.user.id = token.id as string
        
        // Fetch user profile data
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, title')
          .eq('user_id', token.id)
          .single()
        
        if (profile?.name) {
          session.user.name = profile.name
        }
      }
      return session
    }
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
}

// Helper function to create a new user
export async function createUser(email: string, password: string, name: string) {
  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)
    
    // Create user in Supabase
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        email,
        password_hash: hashedPassword,
      })
      .select()
      .single()
    
    if (error) {
      throw new Error(error.message)
    }
    
    // Update the profile with the provided name
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ name })
      .eq('user_id', user.id)
    
    if (profileError) {
      console.error('Error updating profile:', profileError.message)
    }
    
    return { user, error: null }
  } catch (error) {
    return { 
      user: null, 
      error: error instanceof Error ? error.message : 'Unknown error occurred' 
    }
  }
}

// Helper function to get user profile
export async function getUserProfile(userId: string) {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()
  
  return { profile, error }
} 