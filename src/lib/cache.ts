// Simple in-memory cache for API responses and job data
interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class CacheManager {
  private cache = new Map<string, CacheEntry<unknown>>()
  
  set<T>(key: string, data: T, ttl: number = 300000): void { // Default 5 minutes
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }
  
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }
    
    const now = Date.now()
    const isExpired = (now - entry.timestamp) > entry.ttl
    
    if (isExpired) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data as T
  }
  
  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false
    
    const now = Date.now()
    const isExpired = (now - entry.timestamp) > entry.ttl
    
    if (isExpired) {
      this.cache.delete(key)
      return false
    }
    
    return true
  }
  
  clear(): void {
    this.cache.clear()
  }
  
  delete(key: string): void {
    this.cache.delete(key)
  }
  
  // Get cache stats for monitoring
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      memory: this.estimateMemoryUsage()
    }
  }
  
  private estimateMemoryUsage(): number {
    // Rough estimation of memory usage in bytes
    let size = 0
    for (const [key, entry] of this.cache) {
      size += key.length * 2 // Approximate character size
      size += JSON.stringify(entry.data).length * 2
      size += 16 // Metadata overhead
    }
    return size
  }
}

// Global cache instance
export const apiCache = new CacheManager()

// Cache keys constants
export const CACHE_KEYS = {
  JOBS: 'jobs',
  APPLICATIONS: 'applications',
  NOTIFICATIONS: 'notifications',
  USER_PROFILE: 'user_profile',
  JOB_RECOMMENDATIONS: 'job_recommendations'
} as const

// Cache TTL constants (in milliseconds)
export const CACHE_TTL = {
  SHORT: 60000,      // 1 minute
  MEDIUM: 300000,    // 5 minutes  
  LONG: 900000,      // 15 minutes
  VERY_LONG: 3600000 // 1 hour
} as const

// Cached API fetch wrapper
export async function cachedFetch<T>(
  url: string, 
  options: RequestInit = {},
  cacheKey?: string,
  ttl: number = CACHE_TTL.MEDIUM
): Promise<T> {
  const key = cacheKey || `fetch_${url}`
  
  // Check cache first
  const cached = apiCache.get<T>(key)
  if (cached) {
    console.log(`🎯 Cache hit for ${key}`)
    return cached
  }
  
  console.log(`📡 Cache miss, fetching ${key}`)
  
  try {
    const response = await fetch(url, options)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data: T = await response.json()
    
    // Cache the successful response
    apiCache.set(key, data, ttl)
    
    return data
  } catch (error) {
    console.error(`Failed to fetch ${url}:`, error)
    throw error
  }
}

// Debounce utility for search inputs
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

// Throttle utility for frequent API calls
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Preload utility for critical resources
export function preloadData(urls: string[]): void {
  urls.forEach(url => {
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.href = url
    document.head.appendChild(link)
  })
}

// Performance monitoring
export class PerformanceMonitor {
  private static metrics: Record<string, number[]> = {}
  
  static startTimer(name: string): () => number {
    const start = performance.now()
    
    return () => {
      const duration = performance.now() - start
      
      if (!this.metrics[name]) {
        this.metrics[name] = []
      }
      
      this.metrics[name].push(duration)
      
      // Keep only last 100 measurements
      if (this.metrics[name].length > 100) {
        this.metrics[name] = this.metrics[name].slice(-100)
      }
      
      console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`)
      return duration
    }
  }
  
  static getMetrics() {
    const summary: Record<string, { avg: number; min: number; max: number; count: number }> = {}
    
    for (const [name, times] of Object.entries(this.metrics)) {
      if (times.length > 0) {
        summary[name] = {
          avg: times.reduce((a, b) => a + b, 0) / times.length,
          min: Math.min(...times),
          max: Math.max(...times),
          count: times.length
        }
      }
    }
    
    return summary
  }
}

// Virtual scrolling utility for large lists
export function useVirtualScroll<T>(
  items: T[],
  itemHeight: number,
  containerHeight: number,
  scrollTop: number = 0
) {
  const visibleItems = Math.ceil(containerHeight / itemHeight) + 2
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - 1)
  const endIndex = Math.min(items.length, startIndex + visibleItems)
  
  return {
    visibleItems: items.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    totalHeight: items.length * itemHeight,
    offsetY: startIndex * itemHeight
  }
} 