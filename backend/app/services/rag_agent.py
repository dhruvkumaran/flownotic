import os
import httpx
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional

# STRICT ABSOLUTE IMPORTS
from app.models.job import Job
from app.models.skill_tree import SkillTree, TreeNode

class CareerRagAgent:
    def __init__(self):
        # Grab your API key from the .env file
        self.api_key = os.getenv("LLM_API_KEY", "")
        
        # Example using a generic LLM API endpoint (e.g., Gemini or OpenAI). 
        # Update this URL based on the specific LLM provider you choose.
        self.api_url = os.getenv(
            "LLM_API_URL", 
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
        )

    def retrieve_context(self, db: Session, query: str, user_id: int) -> str:
        """
        Retrieves relevant context.
        Filters skill tree nodes by user ID and public status to prevent data leakage.
        """
        search_term = f"%{query}%"

        # 1. Search for relevant jobs (Publicly available)
        jobs: List[Job] = db.query(Job).filter(
            or_(
                Job.title.ilike(search_term),
                Job.description.ilike(search_term)
            )
        ).limit(3).all()

        # 2. Search for relevant Skill Tree Nodes (Only belonging to user or marked public)
        # We join with SkillTree to check the owner and visibility
        nodes: List[TreeNode] = db.query(TreeNode).join(SkillTree).filter(
            or_(
                TreeNode.label.ilike(search_term),
                TreeNode.description.ilike(search_term)
            ),
            or_(
                SkillTree.user_id == user_id,
                SkillTree.is_public == True
            )
        ).limit(3).all()

        # 3. Format context string
        context_parts = []
        
        if jobs:
            context_parts.append("--- Relevant Open Jobs ---")
            for job in jobs:
                # Use getattr for safety if exact column names vary
                title = getattr(job, 'title', 'Unknown Title')
                company = getattr(job, 'company', 'Unknown Company')
                reqs = getattr(job, 'requirements', getattr(job, 'description', ''))[:200]
                context_parts.append(f"Role: {title} at {company}\nDetails: {reqs}...")

        if nodes:
            context_parts.append("\n--- Relevant Skill Tree Nodes ---")
            for node in nodes:
                title = getattr(node, 'label', 'Unknown Skill')
                desc = getattr(node, 'description', '')[:200]
                context_parts.append(f"Skill: {title}\nDescription: {desc}...")

        if not context_parts:
            return "No specific jobs or skills found in the database for this query."

        return "\n".join(context_parts)

    async def generate_response(self, query: str, context: str) -> str:
        """
        Calls the LLM API asynchronously using HTTPX.
        """
        if not self.api_key:
            return "Error: LLM_API_KEY is not set in the environment variables."

        system_prompt = (
            "You are the 'Flownotic' AI Career Advisor for Computer Science students. "
            "Use the provided context (database jobs and skill tree nodes) to answer the student's query. "
            "Be encouraging, concise, and structured. If the context doesn't have the exact answer, "
            "give general CS career advice but mention it's outside the current database."
        )

        prompt = f"Context:\n{context}\n\nStudent Query: {query}"

        # Note: The payload structure here assumes the Gemini API. 
        # Adjust if using OpenAI or another provider.
        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"parts": [{"text": prompt}]}]
        }
        
        headers = {"Content-Type": "application/json"}
        
        # Adding the key as a query param (standard for Gemini)
        url_with_key = f"{self.api_url}?key={self.api_key}"

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    url_with_key, 
                    json=payload, 
                    headers=headers,
                    timeout=15.0
                )
                response.raise_for_status()
                data = response.json()
                
                # Extract text based on Gemini's response schema
                return data["candidates"][0]["content"]["parts"][0]["text"]
                
            except httpx.HTTPError as e:
                return f"AI Service is currently unavailable. Error: {str(e)}"
            except (KeyError, IndexError):
                return "Failed to parse the response from the AI model."

    async def ask(self, db: Session, query: str, user_id: int) -> str:
        """
        Main orchestration method: Retrieve -> Augment -> Generate
        """
        # 1. Retrieve (Protected by User ID)
        context = self.retrieve_context(db, query, user_id)
        
        # 2. Augment & Generate
        answer = await self.generate_response(query, context)
        
        return answer

# Singleton instance to be used across the app
rag_agent = CareerRagAgent()