import httpx
from bs4 import BeautifulSoup
from sqlalchemy.orm import Session
from app.models.job import Job
from app.schemas import JobCreate

async def scrape_cse_jobs(db: Session):
    """
    Scrapes software engineering jobs and saves them to the PostgreSQL database.
    """
    url = "https://remoteok.com/remote-software-engineer-jobs"
    
    # We use a user-agent so the website thinks we are a real browser, not a bot
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    }

    try:
        # 1. Fetch the webpage asynchronously
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers, timeout=10.0)
            response.raise_for_status() # Check for errors (like 404 or 500)

        # 2. Parse the HTML using BeautifulSoup
        soup = BeautifulSoup(response.text, "html.parser")
        
        # 3. Find the job rows (RemoteOK uses <tr class="job"> for job listings)
        job_elements = soup.find_all("tr", class_="job")
        
        scraped_count = 0
        
        for job_elem in job_elements:
            # Extract data safely
            title_elem = job_elem.find("h2", itemprop="title")
            company_elem = job_elem.find("h3", itemprop="name")
            link_elem = job_elem.get("data-href")
            
            if title_elem and company_elem:
                title = title_elem.text.strip()
                company = company_elem.text.strip()
                link = f"https://remoteok.com{link_elem}" if link_elem else None
                
                # 4. Check if this job already exists in our database to avoid duplicates
                existing_job = db.query(Job).filter(Job.title == title, Job.company == company).first()
                
                if not existing_job:
                    # 5. Save new job to the database
                    new_job = Job(title=title, company=company, link=link, description="Scraped from RemoteOK")
                    db.add(new_job)
                    scraped_count += 1
        
        db.commit()
        return {"message": f"Successfully scraped and added {scraped_count} new CSE jobs!"}

    except Exception as e:
        return {"error": f"Scraping failed: {str(e)}"}