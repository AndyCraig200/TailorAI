"""
TailorAI MCP Server - Example Implementation
This is a reference implementation showing how to create an MCP server for TailorAI.
Place this in: TailorAI-Agent/tailorai_mcp_server/server.py
"""

import asyncio
import json
import os
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from datetime import datetime

# MCP imports
from mcp.server import Server
from mcp.types import Tool, TextContent
from mcp.server.stdio import stdio_server

# Supabase client
from supabase import create_client, Client
import openai

# Configuration
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Initialize clients
supabase: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
openai_client = openai.OpenAI(api_key=OPENAI_API_KEY)

# Data models
@dataclass
class UserProfile:
    id: str
    user_id: str
    name: Optional[str]
    title: Optional[str]
    skills: List[str]
    location: Optional[str]
    target_salary: Optional[int]
    resume_text: Optional[str]

@dataclass
class Job:
    id: str
    title: str
    company: Optional[str]
    location: Optional[str]
    description: Optional[str]
    requirements: Optional[str]
    salary_min: Optional[int]
    salary_max: Optional[int]
    source_url: Optional[str]
    posted_date: Optional[str]
    is_active: bool

@dataclass
class Application:
    id: str
    user_id: str
    job_id: str
    status: str
    tailored_resume: Optional[str]
    cover_letter: Optional[str]
    notes: Optional[str]
    applied_at: Optional[str]

# Create MCP server
server = Server("tailorai-mcp-server")

# Profile Tools
@server.call_tool()
async def get_user_profile(user_id: str) -> List[TextContent]:
    """Get complete user profile including skills, preferences, and experience."""
    try:
        response = supabase.table("profiles").select("*").eq("user_id", user_id).single().execute()
        
        if not response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Profile not found",
                "user_id": user_id
            }))]
        
        profile_data = response.data
        # Convert skills from database format if needed
        if profile_data.get("skills") and isinstance(profile_data["skills"], str):
            profile_data["skills"] = json.loads(profile_data["skills"])
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "profile": profile_data
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to get profile: {str(e)}",
            "user_id": user_id
        }))]

@server.call_tool()
async def get_job_preferences(user_id: str) -> List[TextContent]:
    """Get user's job search preferences and criteria."""
    try:
        # Get profile data for preferences
        profile_response = supabase.table("profiles").select(
            "skills, location, target_salary, title"
        ).eq("user_id", user_id).single().execute()
        
        if not profile_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Profile not found",
                "user_id": user_id
            }))]
        
        profile = profile_response.data
        
        # Get recent application data to infer preferences
        apps_response = supabase.table("applications").select(
            "job:jobs(title, company, location, salary_min, salary_max)"
        ).eq("user_id", user_id).order("created_at", desc=True).limit(10).execute()
        
        recent_applications = apps_response.data or []
        
        preferences = {
            "skills": profile.get("skills", []),
            "preferred_location": profile.get("location"),
            "target_salary": profile.get("target_salary"),
            "current_title": profile.get("title"),
            "recent_job_types": [app["job"]["title"] for app in recent_applications if app.get("job")],
            "preferred_companies": list(set([app["job"]["company"] for app in recent_applications if app.get("job") and app["job"].get("company")])),
            "salary_range": {
                "min": profile.get("target_salary", 0) * 0.8 if profile.get("target_salary") else None,
                "max": profile.get("target_salary", 0) * 1.2 if profile.get("target_salary") else None
            }
        }
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "preferences": preferences
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to get preferences: {str(e)}",
            "user_id": user_id
        }))]

@server.call_tool()
async def update_job_preferences(user_id: str, preferences: str) -> List[TextContent]:
    """Update user's job search preferences."""
    try:
        preferences_data = json.loads(preferences)
        
        # Update profile with new preferences
        update_data = {}
        if "skills" in preferences_data:
            update_data["skills"] = preferences_data["skills"]
        if "location" in preferences_data:
            update_data["location"] = preferences_data["location"]
        if "target_salary" in preferences_data:
            update_data["target_salary"] = preferences_data["target_salary"]
        if "title" in preferences_data:
            update_data["title"] = preferences_data["title"]
        
        response = supabase.table("profiles").update(update_data).eq("user_id", user_id).execute()
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "updated_fields": list(update_data.keys()),
            "message": "Preferences updated successfully"
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to update preferences: {str(e)}",
            "user_id": user_id
        }))]

# Job Tools
@server.call_tool()
async def search_saved_jobs(user_id: str, filters: str = "{}") -> List[TextContent]:
    """Search through user's saved jobs with filters."""
    try:
        filters_data = json.loads(filters) if filters else {}
        
        query = supabase.table("applications").select(
            "*, job:jobs(*)"
        ).eq("user_id", user_id)
        
        # Apply filters
        if filters_data.get("status"):
            query = query.eq("status", filters_data["status"])
        
        if filters_data.get("company"):
            query = query.ilike("job.company", f"%{filters_data['company']}%")
        
        response = query.order("created_at", desc=True).execute()
        
        jobs = []
        for app in response.data:
            if app.get("job"):
                job_data = app["job"]
                job_data["application_status"] = app["status"]
                job_data["application_id"] = app["id"]
                jobs.append(job_data)
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "jobs": jobs,
            "count": len(jobs)
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to search jobs: {str(e)}",
            "user_id": user_id
        }))]

@server.call_tool()
async def add_job_to_database(job_data: str) -> List[TextContent]:
    """Add a new job to the TailorAI database."""
    try:
        job_info = json.loads(job_data)
        
        # Check if job already exists by URL
        if job_info.get("source_url"):
            existing = supabase.table("jobs").select("id").eq("source_url", job_info["source_url"]).execute()
            if existing.data:
                return [TextContent(type="text", text=json.dumps({
                    "success": True,
                    "job_id": existing.data[0]["id"],
                    "message": "Job already exists",
                    "is_new": False
                }))]
        
        # Insert new job
        insert_data = {
            "title": job_info.get("title", ""),
            "company": job_info.get("company"),
            "location": job_info.get("location"),
            "description": job_info.get("description"),
            "requirements": job_info.get("requirements"),
            "salary_min": job_info.get("salary_min"),
            "salary_max": job_info.get("salary_max"),
            "source_url": job_info.get("source_url"),
            "posted_date": job_info.get("posted_date"),
            "is_active": True
        }
        
        response = supabase.table("jobs").insert(insert_data).execute()
        
        if response.data:
            job_id = response.data[0]["id"]
            return [TextContent(type="text", text=json.dumps({
                "success": True,
                "job_id": job_id,
                "message": "Job added successfully",
                "is_new": True
            }))]
        else:
            raise Exception("Failed to insert job")
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to add job: {str(e)}"
        }))]

@server.call_tool()
async def get_job_recommendations(user_id: str, limit: str = "20") -> List[TextContent]:
    """Get AI-generated job recommendations for user."""
    try:
        limit_int = int(limit)
        
        # Get user profile
        profile_response = supabase.table("profiles").select("*").eq("user_id", user_id).single().execute()
        if not profile_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Profile not found"
            }))]
        
        profile = profile_response.data
        user_skills = profile.get("skills", [])
        user_location = profile.get("location", "")
        target_salary = profile.get("target_salary")
        
        # Get all active jobs
        jobs_response = supabase.table("jobs").select("*").eq("is_active", True).order("posted_date", desc=True).limit(50).execute()
        jobs = jobs_response.data or []
        
        # Calculate match scores
        recommendations = []
        for job in jobs:
            match_score = await calculate_job_match_score(user_id, job["id"])
            
            if match_score > 30:  # Only include decent matches
                job["match_score"] = match_score
                recommendations.append(job)
        
        # Sort by match score and limit
        recommendations.sort(key=lambda x: x["match_score"], reverse=True)
        recommendations = recommendations[:limit_int]
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "recommendations": recommendations,
            "count": len(recommendations)
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to get recommendations: {str(e)}"
        }))]

@server.call_tool()
async def calculate_job_match_score(user_id: str, job_id: str) -> List[TextContent]:
    """Calculate compatibility score between user and job."""
    try:
        # Get user profile
        profile_response = supabase.table("profiles").select("*").eq("user_id", user_id).single().execute()
        if not profile_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Profile not found",
                "score": 0
            }))]
        
        profile = profile_response.data
        
        # Get job details
        job_response = supabase.table("jobs").select("*").eq("id", job_id).single().execute()
        if not job_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Job not found",
                "score": 0
            }))]
        
        job = job_response.data
        
        # Calculate match score
        score = 0
        max_score = 100
        
        # Skills matching (50% weight)
        user_skills = profile.get("skills", [])
        job_requirements = job.get("requirements", "") + " " + job.get("description", "")
        
        if user_skills and job_requirements:
            skill_matches = sum(1 for skill in user_skills if skill.lower() in job_requirements.lower())
            skill_score = (skill_matches / len(user_skills)) * 50 if user_skills else 0
            score += min(skill_score, 50)
        
        # Location matching (20% weight)
        user_location = profile.get("location", "").lower()
        job_location = job.get("location", "").lower()
        
        if "remote" in job_location:
            score += 20
        elif user_location and job_location and user_location in job_location:
            score += 20
        elif user_location and job_location:
            score += 10
        
        # Salary matching (20% weight)
        target_salary = profile.get("target_salary")
        job_salary_min = job.get("salary_min")
        job_salary_max = job.get("salary_max")
        
        if target_salary and (job_salary_min or job_salary_max):
            if job_salary_min and target_salary >= job_salary_min * 0.8:
                score += 20
            elif job_salary_max and target_salary <= job_salary_max * 1.2:
                score += 15
        
        # Title similarity (10% weight)
        user_title = profile.get("title", "").lower()
        job_title = job.get("title", "").lower()
        
        if user_title and job_title:
            common_words = set(user_title.split()) & set(job_title.split())
            if common_words:
                score += len(common_words) * 2
        
        final_score = min(int(score), 100)
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "score": final_score,
            "breakdown": {
                "skills_score": min(skill_score if 'skill_score' in locals() else 0, 50),
                "location_score": 20 if "remote" in job_location else (20 if user_location and job_location and user_location in job_location else 0),
                "salary_score": 20 if target_salary and job_salary_min and target_salary >= job_salary_min * 0.8 else 0,
                "title_score": len(common_words) * 2 if 'common_words' in locals() else 0
            }
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to calculate match score: {str(e)}",
            "score": 0
        }))]

# Application Tools
@server.call_tool()
async def create_application(user_id: str, job_id: str) -> List[TextContent]:
    """Create new job application entry."""
    try:
        insert_data = {
            "user_id": user_id,
            "job_id": job_id,
            "status": "saved",
            "created_at": datetime.now().isoformat()
        }
        
        response = supabase.table("applications").insert(insert_data).execute()
        
        if response.data:
            application_id = response.data[0]["id"]
            return [TextContent(type="text", text=json.dumps({
                "success": True,
                "application_id": application_id,
                "message": "Application created successfully"
            }))]
        else:
            raise Exception("Failed to create application")
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to create application: {str(e)}"
        }))]

@server.call_tool()
async def get_user_applications(user_id: str, status: str = "") -> List[TextContent]:
    """Get user's job applications with optional status filter."""
    try:
        query = supabase.table("applications").select(
            "*, job:jobs(*)"
        ).eq("user_id", user_id)
        
        if status:
            query = query.eq("status", status)
        
        response = query.order("created_at", desc=True).execute()
        
        applications = response.data or []
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "applications": applications,
            "count": len(applications)
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to get applications: {str(e)}"
        }))]

@server.call_tool()
async def update_application_status(application_id: str, status: str) -> List[TextContent]:
    """Update job application status."""
    try:
        valid_statuses = ["saved", "applied", "interview", "rejected", "offer"]
        if status not in valid_statuses:
            return [TextContent(type="text", text=json.dumps({
                "error": f"Invalid status. Must be one of: {valid_statuses}"
            }))]
        
        update_data = {"status": status}
        if status == "applied":
            update_data["applied_at"] = datetime.now().isoformat()
        
        response = supabase.table("applications").update(update_data).eq("id", application_id).execute()
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "message": f"Application status updated to {status}"
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to update application status: {str(e)}"
        }))]

# AI Tools
@server.call_tool()
async def tailor_resume_for_job(user_id: str, job_id: str) -> List[TextContent]:
    """Generate tailored resume for specific job."""
    try:
        # Get user profile
        profile_response = supabase.table("profiles").select("*").eq("user_id", user_id).single().execute()
        if not profile_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Profile not found"
            }))]
        
        profile = profile_response.data
        original_resume = profile.get("resume_text", "")
        
        if not original_resume:
            return [TextContent(type="text", text=json.dumps({
                "error": "No resume found in profile"
            }))]
        
        # Get job details
        job_response = supabase.table("jobs").select("*").eq("id", job_id).single().execute()
        if not job_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Job not found"
            }))]
        
        job = job_response.data
        job_description = f"Title: {job['title']}\nCompany: {job.get('company', '')}\nDescription: {job.get('description', '')}\nRequirements: {job.get('requirements', '')}"
        
        # Generate tailored resume using OpenAI
        prompt = f"""
        Please tailor this resume for the job posting below. Keep all information truthful but emphasize relevant skills and experience.
        
        Original Resume:
        {original_resume}
        
        Job Description:
        {job_description}
        
        Return only the tailored resume text:
        """
        
        response = openai_client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=1000,
            temperature=0.3
        )
        
        tailored_resume = response.choices[0].message.content or original_resume
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "tailored_resume": tailored_resume,
            "job_title": job["title"],
            "company": job.get("company", "")
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to tailor resume: {str(e)}"
        }))]

@server.call_tool()
async def generate_cover_letter(user_id: str, job_id: str) -> List[TextContent]:
    """Generate personalized cover letter for job application."""
    try:
        # Get user profile
        profile_response = supabase.table("profiles").select("*").eq("user_id", user_id).single().execute()
        if not profile_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Profile not found"
            }))]
        
        profile = profile_response.data
        
        # Get job details
        job_response = supabase.table("jobs").select("*").eq("id", job_id).single().execute()
        if not job_response.data:
            return [TextContent(type="text", text=json.dumps({
                "error": "Job not found"
            }))]
        
        job = job_response.data
        
        # Generate cover letter using OpenAI
        prompt = f"""
        Write a professional cover letter based on this profile and job posting.
        
        User Profile:
        Name: {profile.get('name', 'N/A')}
        Title: {profile.get('title', 'N/A')}
        Skills: {', '.join(profile.get('skills', []))}
        Resume: {profile.get('resume_text', '')[:500]}...
        
        Job Details:
        Title: {job['title']}
        Company: {job.get('company', 'N/A')}
        Description: {job.get('description', 'N/A')}
        Requirements: {job.get('requirements', 'N/A')}
        
        Keep it concise (3 paragraphs max) and professional:
        """
        
        response = openai_client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=500,
            temperature=0.4
        )
        
        cover_letter = response.choices[0].message.content or ""
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "cover_letter": cover_letter,
            "job_title": job["title"],
            "company": job.get("company", "")
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to generate cover letter: {str(e)}"
        }))]

@server.call_tool()
async def analyze_job_description(job_description: str) -> List[TextContent]:
    """Extract key requirements and skills from job description."""
    try:
        prompt = f"""
        Analyze this job description and extract:
        1. Required skills and technologies
        2. Experience level needed
        3. Key responsibilities
        4. Nice-to-have qualifications
        5. Company culture indicators
        
        Return as JSON with these sections.
        
        Job Description:
        {job_description}
        """
        
        response = openai_client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=600,
            temperature=0.2
        )
        
        analysis_text = response.choices[0].message.content or "{}"
        
        # Try to parse as JSON, fallback to text if it fails
        try:
            analysis = json.loads(analysis_text)
        except:
            analysis = {"raw_analysis": analysis_text}
        
        return [TextContent(type="text", text=json.dumps({
            "success": True,
            "analysis": analysis
        }))]
        
    except Exception as e:
        return [TextContent(type="text", text=json.dumps({
            "error": f"Failed to analyze job description: {str(e)}"
        }))]

# Define available tools
tools = [
    Tool(
        name="get_user_profile",
        description="Get complete user profile including skills, preferences, and experience",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID to get profile for"}
            },
            "required": ["user_id"]
        }
    ),
    Tool(
        name="get_job_preferences", 
        description="Get user's job search preferences and criteria",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID to get preferences for"}
            },
            "required": ["user_id"]
        }
    ),
    Tool(
        name="update_job_preferences",
        description="Update user's job search preferences",
        inputSchema={
            "type": "object", 
            "properties": {
                "user_id": {"type": "string", "description": "User ID to update preferences for"},
                "preferences": {"type": "string", "description": "JSON string of preferences to update"}
            },
            "required": ["user_id", "preferences"]
        }
    ),
    Tool(
        name="search_saved_jobs",
        description="Search through user's saved jobs with filters",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID to search jobs for"},
                "filters": {"type": "string", "description": "JSON string of search filters", "default": "{}"}
            },
            "required": ["user_id"]
        }
    ),
    Tool(
        name="add_job_to_database",
        description="Add a new job to the TailorAI database",
        inputSchema={
            "type": "object",
            "properties": {
                "job_data": {"type": "string", "description": "JSON string of job data to add"}
            },
            "required": ["job_data"]
        }
    ),
    Tool(
        name="get_job_recommendations",
        description="Get AI-generated job recommendations for user",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID to get recommendations for"},
                "limit": {"type": "string", "description": "Maximum number of recommendations", "default": "20"}
            },
            "required": ["user_id"]
        }
    ),
    Tool(
        name="calculate_job_match_score",
        description="Calculate compatibility score between user and job",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID"},
                "job_id": {"type": "string", "description": "Job ID to calculate match score for"}
            },
            "required": ["user_id", "job_id"]
        }
    ),
    Tool(
        name="create_application",
        description="Create new job application entry",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID"},
                "job_id": {"type": "string", "description": "Job ID to apply to"}
            },
            "required": ["user_id", "job_id"]
        }
    ),
    Tool(
        name="get_user_applications",
        description="Get user's job applications with optional status filter",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID"},
                "status": {"type": "string", "description": "Filter by application status", "default": ""}
            },
            "required": ["user_id"]
        }
    ),
    Tool(
        name="update_application_status",
        description="Update job application status",
        inputSchema={
            "type": "object",
            "properties": {
                "application_id": {"type": "string", "description": "Application ID to update"},
                "status": {"type": "string", "description": "New status: saved, applied, interview, rejected, offer"}
            },
            "required": ["application_id", "status"]
        }
    ),
    Tool(
        name="tailor_resume_for_job",
        description="Generate tailored resume for specific job",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID"},
                "job_id": {"type": "string", "description": "Job ID to tailor resume for"}
            },
            "required": ["user_id", "job_id"]
        }
    ),
    Tool(
        name="generate_cover_letter",
        description="Generate personalized cover letter for job application",
        inputSchema={
            "type": "object",
            "properties": {
                "user_id": {"type": "string", "description": "User ID"},
                "job_id": {"type": "string", "description": "Job ID to generate cover letter for"}
            },
            "required": ["user_id", "job_id"]
        }
    ),
    Tool(
        name="analyze_job_description",
        description="Extract key requirements and skills from job description",
        inputSchema={
            "type": "object",
            "properties": {
                "job_description": {"type": "string", "description": "Job description text to analyze"}
            },
            "required": ["job_description"]
        }
    )
]

# Main server function
async def main():
    """Main server entry point."""
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream, 
            write_stream, 
            server.create_initialization_options()
        )

if __name__ == "__main__":
    asyncio.run(main())