from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
from groq import Groq
from dotenv import load_dotenv
import os
import uuid
from datetime import datetime, timedelta
from typing import Dict, Optional, List
import re

# -----------------------------
# Setup
# -----------------------------
load_dotenv()

app = FastAPI(title="VCE Interactive Chatbot API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load college data
try:
    with open("college_data.json", "r", encoding="utf-8") as f:
        college_data = json.load(f)
    print(f"✅ College data loaded with {len(college_data)} keys")
except Exception as e:
    print(f"❌ Failed to load college_data.json: {e}")
    college_data = {}

# Groq API - Updated models
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
AVAILABLE_MODELS = [
    "llama-3.3-70b-versatile",  # Latest model
    "llama-3.2-90b-vision-preview",
    "llama-3.2-11b-vision-preview",
    "llama-3.2-1b-preview",
    "llama-3.1-8b-instant",
    "mixtral-8x7b-32768"
]

selected_model = None
groq_available = False

if not GROQ_API_KEY:
    print("⚠️ GROQ_API_KEY not found in .env file")
else:
    try:
        client = Groq(api_key=GROQ_API_KEY)
        
        # Try to find a working model
        for model in AVAILABLE_MODELS:
            try:
                print(f"Testing model: {model}")
                test_completion = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": "Hello"}],
                    max_tokens=5
                )
                selected_model = model
                groq_available = True
                print(f"✅ Successfully connected to Groq API with model: {model}")
                break
            except Exception as e:
                print(f"  ❌ Model {model} failed: {e}")
                continue
        
        if not selected_model:
            print("❌ All tested models failed. Check your API key or try different models.")
            
    except Exception as e:
        print(f"❌ Groq API initialization failed: {e}")

print(f"📊 Status: Groq API {'available' if groq_available else 'unavailable'}, Model: {selected_model}")

# Fallback college responses (enhanced)
FALLBACK_RESPONSES = {
    "placements": """## 🏢 Placements at Vardhaman College of Engineering

### 📊 Placement Statistics (2023-24 Academic Year)
- **Highest Package:** ₹45 Lakhs Per Annum (Microsoft)
- **Average Package:** ₹7.5 Lakhs Per Annum
- **Median Package:** ₹6.8 Lakhs Per Annum
- **Placement Rate:** 92% of eligible students
- **Total Offers:** 450+ across all branches

### 🏆 Top Recruiters (2023-24)

#### Technology Companies:
Microsoft, Amazon, Google, Oracle, Infosys, TCS, Wipro, Accenture

#### Core Engineering Companies:
Tata Motors, L&T, Bosch, Siemens, Schneider Electric

#### Consulting & Analytics:
Deloitte, KPMG, PwC, EY, Mu Sigma

#### Startups & Product Companies:
Zoho, Freshworks, Paytm, Flipkart

### 🎯 Department-wise Highlights
- **Computer Science Engineering:** 98% placement, Average: ₹8.5 LPA
- **Electronics & Communication Engineering:** 94% placement, Average: ₹7.2 LPA
- **Electrical & Electronics Engineering:** 90% placement, Average: ₹6.8 LPA
- **Mechanical Engineering:** 88% placement, Average: ₹6.5 LPA
- **Civil Engineering:** 85% placement, Average: ₹6.2 LPA

### 🔄 Placement Process

1. **Pre-Placement Training (July-August)**
   - Aptitude and technical test preparation
   - Resume building workshops
   - Mock group discussion and personal interview sessions
   - Soft skills training programs

2. **Company Registration (September)**
   - Companies register through Training & Placement portal
   - Job descriptions and eligibility criteria are shared

3. **Campus Drive Season (October-March)**
   - Pre-placement talks (PPT) by visiting companies
   - Online tests and coding assessment rounds
   - Technical and HR interview rounds
   - Offer letter distribution

### 🎖️ Special Achievements
- Microsoft selected 15 students with packages ₹30L+
- 3 students received international job offers (Dubai, Singapore)
- 20+ Pre-Placement Offers (PPOs) from internship companies
- Google Code Jam - 5 finalists from VCE

### 📈 Trends & Growth
- 25% increase in average package over the last 3 years
- 40+ new companies visited campus this year
- 150+ internship opportunities converted to PPOs

### 🔗 Training & Placement Cell
- **Head:** Dr. R. K. Sharma
- **Email:** placements@vce.ac.in
- **Phone:** +91-40-12345678
- **Office:** Block-C, First Floor
- **Working Hours:** 9:00 AM - 5:00 PM (Monday-Saturday)

### 💡 Pro Tips for Students
1. Start preparation from your 3rd year
2. Build strong projects and maintain an active GitHub profile
3. Participate regularly in coding competitions
4. Attend all training and placement sessions
5. Maintain a good academic record throughout

Would you like to know about specific companies, internship opportunities, or preparation tips?""",,

    "admissions": """## 🎓 Admission Process for Vardhaman College of Engineering (2024-25)

### 📅 Important Dates
- **Application Start:** March 1, 2024
- **Last Date for Application:** May 31, 2024
- **Entrance Exam:** June 15, 2024
- **Counselling:** July 1-15, 2024
- **Classes Begin:** August 1, 2024

### 🎯 Eligibility Criteria

#### For B.Tech Programs:
- **Academic Qualification:** 10+2 with minimum 75% aggregate in Physics, Chemistry, and Mathematics
- **Entrance Exam:** Valid score in EAMCET/JEE Main/State Entrance Exam
- **Age Limit:** Minimum 17 years as on December 31, 2024

#### For M.Tech Programs:
- **Academic Qualification:** B.Tech/B.E. degree with minimum 60% aggregate
- **Entrance Exam:** Valid GATE score or PGECET qualification
- **Specialization:** Must be in relevant branch from undergraduate studies

### 📝 Step-by-Step Application Process

1. **Online Registration**
   - Visit the official admissions portal: admissions.vce.ac.in
   - Create your account with valid email and phone number

2. **Fill Application Form**
   - Enter personal details (name, address, contact information)
   - Provide academic details from 10th and 12th standard
   - Select your preferred program and specialization

3. **Upload Required Documents**
   - 10th and 12th mark sheets
   - Entrance exam score card
   - Transfer certificate from previous institution
   - Caste certificate (if applicable for reservations)
   - Income certificate (for scholarship consideration)

4. **Payment of Application Fee**
   - General Category: ₹1,200
   - SC/ST Category: ₹600
   - Payment can be made online via credit/debit card, net banking, or UPI

5. **Download Admit Card**
   - Admit card will be available on the portal after fee payment
   - Print and carry it for counselling sessions

6. **Attend Counselling**
   - Participate in counselling as per your rank
   - Choose your preferred branch based on availability
   - Complete admission formalities

### 🏷️ Seat Matrix (B.Tech Programs)
- **Computer Science Engineering:** 180 seats
- **Electronics & Communication Engineering:** 120 seats
- **Electrical & Electronics Engineering:** 120 seats
- **Mechanical Engineering:** 120 seats
- **Civil Engineering:** 60 seats
- **Information Technology:** 60 seats

### 💵 Fee Structure (Per Annum)
- **Tuition Fee:** ₹75,000
- **Development Fee:** ₹15,000
- **Examination Fee:** ₹5,000
- **Library Fee:** ₹3,000
- **Sports Fee:** ₹2,000
- **Total Annual Fee:** ₹1,00,000

### 🎖️ Reservation Policy
- Scheduled Caste (SC): 15%
- Scheduled Tribe (ST): 7.5%
- Other Backward Classes (OBC): 27%
- Economically Weaker Sections (EWS): 10%
- Persons with Disabilities (PH): 3%

### 📞 Contact Information
- **Helpline Number:** 1800-123-4567
- **Email:** admissions@vce.ac.in
- **Website:** www.vce.ac.in/admissions

Need more details about specific branches, hostel admissions, or fee payment options? Let me know!""",
}

class Query(BaseModel):
    message: str
    session_id: Optional[str] = None
    user_name: Optional[str] = None

class SessionData(BaseModel):
    session_id: str
    created_at: datetime
    last_activity: datetime
    conversation_history: List[Dict[str, str]]
    user_name: Optional[str] = None
    user_interests: List[str] = []

# -----------------------------
# Session Management
# -----------------------------
sessions: Dict[str, SessionData] = {}

def get_or_create_session(session_id: Optional[str], user_name: Optional[str] = None) -> SessionData:
    if session_id and session_id in sessions:
        session = sessions[session_id]
        session.last_activity = datetime.now()
        return session
    
    new_session_id = session_id or str(uuid.uuid4())[:8]
    session = SessionData(
        session_id=new_session_id,
        created_at=datetime.now(),
        last_activity=datetime.now(),
        conversation_history=[],
        user_name=user_name,
        user_interests=[]
    )
    sessions[new_session_id] = session
    
    # Clean up old sessions
    cleanup_old_sessions()
    
    return session

def cleanup_old_sessions():
    now = datetime.now()
    expired_sessions = [
        sid for sid, session in sessions.items()
        if now - session.last_activity > timedelta(hours=1)
    ]
    for sid in expired_sessions:
        del sessions[sid]

# -----------------------------
# Enhanced Query Processing
# -----------------------------
def detect_query_type(user_msg: str) -> Dict:
    """Enhanced query type detection with confidence scoring"""
    user_msg_lower = user_msg.lower()
    
    # Topic patterns with weights
    topic_patterns = {
        "placements": {
            "keywords": ["placement", "job", "package", "salary", "company", "recruiter", 
                        "career", "campus drive", "interview", "offer", "employment"],
            "questions": ["placement", "package", "company", "recruiter"],
            "weight": 0
        },
        "admissions": {
            "keywords": ["admission", "apply", "eligibility", "cutoff", "entrance", 
                        "counselling", "seat", "application", "admit"],
            "questions": ["admission", "apply", "eligible", "cutoff"],
            "weight": 0
        },
        "courses": {
            "keywords": ["course", "branch", "department", "program", "b.tech", "m.tech",
                        "cse", "ece", "eee", "mech", "civil", "it", "curriculum", "syllabus"],
            "questions": ["course", "branch", "department", "program"],
            "weight": 0
        },
        "fees": {
            "keywords": ["fee", "cost", "tuition", "scholarship", "payment", "hostel fee",
                        "total cost", "expense", "installment"],
            "questions": ["fee", "cost", "scholarship", "payment"],
            "weight": 0
        },
        "hostel": {
            "keywords": ["hostel", "room", "accommodation", "stay", "mess", "food",
                        "hostel fee", "hostel facility", "lodging"],
            "questions": ["hostel", "room", "stay", "accommodation"],
            "weight": 0
        },
        "greeting": {
            "keywords": ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"],
            "weight": 0
        }
    }
    
    # Calculate weights
    detected_topics = []
    for topic, patterns in topic_patterns.items():
        weight = 0
        
        # Check for keywords
        for keyword in patterns["keywords"]:
            if keyword in user_msg_lower:
                weight += 2
        
        # Check for question patterns
        if "questions" in patterns:
            for question in patterns["questions"]:
                if f"{question}" in user_msg_lower:
                    weight += 3
        
        # Direct match bonus
        if topic == user_msg_lower.strip():
            weight += 5
        
        patterns["weight"] = weight
        
        if weight > 0:
            detected_topics.append((topic, weight))
    
    # Sort by weight
    detected_topics.sort(key=lambda x: x[1], reverse=True)
    
    return {
        "primary_topic": detected_topics[0][0] if detected_topics else "general",
        "all_topics": detected_topics,
        "is_greeting": "greeting" in [t[0] for t in detected_topics]
    }

def get_college_data_context(topic: str) -> str:
    """Get relevant context from college data"""
    context_parts = []
    
    # Map topics to possible college_data keys
    topic_to_keys = {
        "placements": ["placements", "statistics", "recruiters", "companies", "packages"],
        "admissions": ["admissions", "eligibility", "dates", "process", "counselling"],
        "courses": ["departments", "courses", "programs", "branches", "curriculum"],
        "fees": ["fees", "scholarships", "payments", "cost"],
        "hostel": ["hostel", "accommodation", "rooms", "facilities"]
    }
    
    if topic in topic_to_keys:
        for possible_key in topic_to_keys[topic]:
            if possible_key in college_data:
                context_parts.append(f"{possible_key.upper()}:\n{college_data[possible_key]}")
    
    # Add general college info if no specific context found
    if not context_parts and college_data:
        for key in ["about", "college", "overview"]:
            if key in college_data:
                context_parts.append(f"ABOUT COLLEGE:\n{college_data[key]}")
                break
    
    return "\n\n".join(context_parts) if context_parts else "No specific college data found for this topic."

# -----------------------------
# Main Chat Endpoint
# -----------------------------
@app.post("/chat")
def chat(query: Query):
    user_msg = query.message.strip()
    
    # Get or create session
    session = get_or_create_session(query.session_id, query.user_name)
    
    # Store user message
    session.conversation_history.append({
        "user": user_msg, 
        "timestamp": datetime.now().isoformat(),
        "type": "user"
    })
    
    # Detect query type
    detection_result = detect_query_type(user_msg)
    primary_topic = detection_result["primary_topic"]
    
    print(f"📨 User Query: '{user_msg}' -> Topic: {primary_topic}")
    
    # Add to user interests if not a greeting
    if primary_topic != "greeting" and primary_topic not in session.user_interests:
        session.user_interests.append(primary_topic)
    
    # Handle greetings
    if detection_result["is_greeting"]:
        greeting_responses = [
            "**Hello! 👋 Welcome to Vardhaman College of Engineering Help Desk!** 🎓\n\nI'm here to assist you with all information about VCE. You can ask me about:\n\n• **Admissions** - Eligibility, dates, process\n• **Courses** - Branches, curriculum, departments\n• **Placements** - Companies, packages, statistics\n• **Campus Life** - Hostel, facilities, events\n• **Fees** - Structure, scholarships, payments\n\nWhat would you like to know today?",
            
            "**Hi there!** I'm your virtual assistant for Vardhaman College of Engineering. 🏫\n\nI can help you with:\n\n📚 **Academic Information**\n🎓 **Admission Procedures**\n💼 **Placement Details**\n🏠 **Campus Facilities**\n💰 **Fee Structure**\n\nFeel free to ask me anything!",
            
            "**Welcome to VCE Chatbot!** 🌟\n\nI'm excited to help you explore Vardhaman College of Engineering! Whether you're a prospective student, parent, or just curious, I can provide information about:\n\n• Admission requirements and deadlines\n• Various engineering programs offered\n• Campus infrastructure and hostel facilities\n• Placement records and recruiters\n• Fee structure and scholarship options\n\nHow can I assist you today?"
        ]
        
        import random
        response = random.choice(greeting_responses)
        
        session.conversation_history.append({
            "assistant": response,
            "type": "assistant",
            "topic": "greeting"
        })
        
        return {
            "reply": response,
            "session_id": session.session_id,
            "topic": "greeting",
            "suggestions": ["placements", "admissions", "courses", "hostel", "fees"]
        }
    
    # Prepare response based on topic
    response = ""
    source = ""
    
    # Try Groq API if available and model is selected
    if groq_available and selected_model:
        try:
            # Get college data context
            context = get_college_data_context(primary_topic)
            
            # Build system prompt
            system_prompt = f"""You are VARUNA, the official AI assistant for Vardhaman College of Engineering (VCE).

COLLEGE INFORMATION (use this as primary source):
{context}

RESPONSE GUIDELINES:
1. **Be accurate** - Use the college information provided above
2. **Be helpful** - Provide clear, actionable information
3. **Be engaging** - Use friendly but professional tone
4. **Be concise** - Break information into sections with markdown
5. **Be proactive** - Ask one relevant follow-up question at the end
6. **Format well** - Use **bold**, bullet points, and emojis sparingly

USER'S QUESTION: "{user_msg}"
TOPIC DETECTED: {primary_topic}

PREVIOUS INTERESTS: {', '.join(session.user_interests) if session.user_interests else 'First interaction'}
"""
            
            completion = client.chat.completions.create(
                model=selected_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_msg}
                ],
                temperature=0.7,
                max_tokens=1000,
                top_p=0.9
            )
            
            response = completion.choices[0].message.content
            source = "groq_api"
            print(f"✅ Response from Groq API using model: {selected_model}")
            
        except Exception as e:
            print(f"❌ Groq API error: {e}")
            # Fallback to local response
            response = get_local_response(primary_topic, user_msg)
            source = "fallback_local"
    else:
        # Use local response
        response = get_local_response(primary_topic, user_msg)
        source = "fallback_local"
        print("ℹ️ Using local fallback response")
    
    # Add follow-up question
    response = add_followup_question(response, primary_topic)
    
    # Store assistant response
    session.conversation_history.append({
        "assistant": response,
        "type": "assistant",
        "topic": primary_topic,
        "source": source
    })
    
    # Prepare return data
    return_data = {
        "reply": response,
        "session_id": session.session_id,
        "topic": primary_topic,
        "source": source,
        "interests": session.user_interests[:3]
    }
    
    # Add suggestions based on topic
    suggestions_map = {
        "placements": ["internship opportunities", "placement preparation", "top recruiters"],
        "admissions": ["application process", "important dates", "required documents"],
        "courses": ["CSE department", "ECE department", "M.Tech programs"],
        "fees": ["scholarships", "payment options", "hostel fees"],
        "hostel": ["facilities", "rules", "food options"]
    }
    
    if primary_topic in suggestions_map:
        return_data["suggestions"] = suggestions_map[primary_topic]
    
    return return_data

def get_local_response(topic: str, user_msg: str) -> str:
    """Get response from local data sources"""
    # Check fallback responses first
    if topic in FALLBACK_RESPONSES:
        return FALLBACK_RESPONSES[topic]
    
    # Check college_data.json
    if college_data:
        # Try direct key match
        if topic in college_data:
            return college_data[topic]
        
        # Try partial match
        for key, value in college_data.items():
            if topic in key.lower() or key.lower() in topic:
                return value
    
    # Generic response
    topics_list = list(FALLBACK_RESPONSES.keys())
    return f"""I understand you're asking about **{topic}**. 

Currently, I have detailed information about:
• **{topics_list[0].title()}** - Companies, packages, statistics
• **{topics_list[1].title()}** - Process, dates, eligibility

For specific information about {topic}, please contact:
📧 **Email:** info@vce.ac.in
📞 **Phone:** 1800-123-4567
🌐 **Website:** www.vce.ac.in

Is there anything else I can help you with from the available topics?"""

def add_followup_question(response: str, topic: str) -> str:
    """Add relevant follow-up question to response"""
    followup_questions = {
        "placements": "\n\n**Would you like to know about:**\n• Specific company recruitment processes?\n• Internship opportunities?\n• Placement preparation tips?",
        "admissions": "\n\n**Need more details about:**\n• Application step-by-step process?\n• Important dates and deadlines?\n• Required documents checklist?",
        "courses": "\n\n**Interested in:**\n• Specific department curriculum?\n• Faculty qualifications?\n• Laboratory facilities?",
        "fees": "\n\n**Want to know about:**\n• Scholarship eligibility?\n• Payment installment options?\n• Hostel fee details?",
        "hostel": "\n\n**Curious about:**\n• Room allocation process?\n• Food menu and quality?\n• Safety and security measures?"
    }
    
    if topic in followup_questions and not response.endswith("?"):
        return response + followup_questions[topic]
    
    return response

# -----------------------------
# Diagnostic Endpoints
# -----------------------------
@app.get("/status")
def get_status():
    """Get current system status"""
    return {
        "status": "operational",
        "groq_api": {
            "available": groq_available,
            "model": selected_model,
            "tested_models": AVAILABLE_MODELS
        },
        "data": {
            "college_data_loaded": bool(college_data),
            "keys_available": list(college_data.keys()) if college_data else [],
            "fallback_topics": list(FALLBACK_RESPONSES.keys())
        },
        "sessions": {
            "active": len(sessions),
            "capacity": "unlimited"
        }
    }

@app.get("/test/{query}")
def test_query(query: str):
    """Test endpoint for specific queries"""
    detection = detect_query_type(query)
    
    # Create a mock session for testing
    test_session = get_or_create_session("test-session")
    
    return {
        "query": query,
        "detection": detection,
        "primary_topic": detection["primary_topic"],
        "college_data_context": get_college_data_context(detection["primary_topic"]),
        "local_response_preview": get_local_response(detection["primary_topic"], query)[:200] + "...",
        "groq_available": groq_available,
        "selected_model": selected_model
    }

@app.get("/data/college")
def get_college_data_info():
    """View college data structure"""
    if not college_data:
        return {"error": "college_data.json not loaded"}
    
    return {
        "total_keys": len(college_data),
        "keys": list(college_data.keys()),
        "sample": {k: college_data[k][:100] + "..." for k in list(college_data.keys())[:3]}
    }

# -----------------------------
# Health & Root
# -----------------------------
@app.get("/")
def root():
    return {
        "service": "VCE College Chatbot API",
        "version": "3.0",
        "status": "running",
        "endpoints": {
            "POST /chat": "Main chat endpoint",
            "GET /status": "System status",
            "GET /test/{query}": "Test specific queries",
            "GET /data/college": "View college data"
        },
        "notice": "Using latest Groq models with fallback system"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "components": {
            "api": "running",
            "groq": "available" if groq_available else "unavailable",
            "data": "loaded" if college_data else "missing",
            "sessions": len(sessions)
        }
    }

# -----------------------------
# Direct Response Endpoints (for quick testing)
# -----------------------------
@app.get("/direct/placements")
def direct_placements():
    """Direct placements endpoint"""
    return {"response": FALLBACK_RESPONSES["placements"]}

@app.get("/direct/admissions")
def direct_admissions():
    """Direct admissions endpoint"""
    return {"response": FALLBACK_RESPONSES["admissions"]}

if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*50)
    print("VCE COLLEGE CHATBOT STARTING...")
    print("="*50)
    print(f"📡 API URL: http://127.0.0.1:8000")
    print(f"📊 Status: Groq API {'✅ Available' if groq_available else '❌ Unavailable'}")
    print(f"🤖 Model: {selected_model or 'None (using fallback)'}")
    print(f"📚 College Data: {len(college_data)} keys loaded")
    print("="*50)
    print("\nQuick Test URLs:")
    print("1. http://127.0.0.1:8000/status")
    print("2. http://127.0.0.1:8000/test/placements")
    print("3. http://127.0.0.1:8000/direct/placements")
    print("\nUse POST /chat for the main chatbot endpoint")
    print("="*50)
    
    uvicorn.run(app, host="127.0.0.1", port=8001)