# MD Rahad Hasan — Software Engineering Portfolio

A modern, colorful, light-themed personal developer portfolio website with a **real AI-powered chatbot** backed by Google Gemini.

---

## Project Structure

```
portfolio/
├── frontend/                 # Static frontend (HTML/CSS/JS)
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── assets/
│       └── profile.jpg       # Your profile photo
│
├── backend/                  # Python FastAPI backend for AI chatbot
│   ├── main.py               # API server
│   ├── knowledge_base.json   # Structured portfolio data for AI context
│   ├── requirements.txt      # Python dependencies
│   └── .env.example          # Environment variable template
│
└── .gitignore
```

---

## Quick Start

### 1. Backend Setup (AI Chatbot)

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

**Get a free Gemini API key:** https://aistudio.google.com/apikey

### 2. Start the Backend Server

```bash
cd backend
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.  
Health check: `http://localhost:8000/api/health`

### 3. Open the Frontend

Simply open `frontend/index.html` in your browser, or use a local server:

```bash
# Using Python
cd frontend
python -m http.server 5500

# Then open http://localhost:5500
```

---

## Personalizing Your Portfolio

### Your Photo

Replace `frontend/assets/profile.jpg` with your own photo. For best results, use a portrait-oriented image (3:4 ratio recommended).

### Your Name & Info

1. **`frontend/index.html`** — Your name is set to "MD Rahad Hasan". Social links are configured for GitHub (`github.com/rahadh634-stack`) and email (`rahadh634@gmail.com`).

2. **`backend/knowledge_base.json`** — Update all profile data. The AI chatbot uses this file as its **sole source of truth** — it will never invent information not listed here.

3. **`frontend/script.js`** — Update `CONFIG.API_BASE_URL` to your deployed backend URL.

### Your Projects

Edit the project cards in `index.html` and add corresponding entries in `knowledge_base.json`. Each project card has:
- Project title and description
- Technology tags
- GitHub repository link
- Live demo link (replace `#` with actual URLs)

### Your CV

Replace the `href="#"` on the "Download CV" button with a link to your hosted resume PDF.

---

## AI Chatbot Details

The chatbot uses **Google Gemini** (gemini-2.5-flash) through a secure backend proxy:

- **Frontend** sends visitor messages to the backend API
- **Backend** injects your portfolio knowledge base as system context
- **Gemini** generates grounded responses about your profile
- **API key is never exposed** to the frontend

### Key Design Decisions

- Low temperature (0.3) for factual, grounded responses
- Strict system prompt prevents hallucination of achievements
- Maximum 400 output tokens per response for concise answers
- Maintains conversation history (last 10 turns) for context
- Displays clear error message when API key is not configured

---

## Deployment

### 🚀 Deploying to Vercel (All-in-One: Frontend + AI Chatbot)

This project is pre-configured with `vercel.json` and `api/index.py` so that **both your website and your Python AI backend deploy together on Vercel** under a single free domain.

1. **Push your code to GitHub:**
   - Create a new repository on [GitHub](https://github.com/new) (e.g. `portfolio`).
   - Push this `portfolio` folder to your repository.

2. **Connect to Vercel:**
   - Go to [vercel.com](https://vercel.com) and sign in (or sign up with GitHub).
   - Click **"Add New..."** &rarr; **"Project"**.
   - Select your `portfolio` repository and click **Import**.

3. **Configure Environment Variables in Vercel:**
   - Expand the **Environment Variables** section.
   - Add:
     - **Key:** `GEMINI_API_KEY`
     - **Value:** *(paste your API key from Google AI Studio)*
   - *(Optional)* Add:
     - **Key:** `GEMINI_MODEL`
     - **Value:** `gemini-1.5-flash`

4. **Click "Deploy":**
   - Vercel will automatically build the static frontend and deploy the Python FastAPI backend as a serverless function.
   - In less than a minute, your portfolio will be live at `https://your-project.vercel.app`!
   - Both your personal website and the AI chatbot will work immediately over HTTPS without needing any CORS or server configuration.

---

### Alternative: Deploy Frontend & Backend Separately

If you prefer continuous container hosting for the backend:
- **Frontend on Vercel / Netlify:** Import repository and set root directory to `frontend/`.
- **Backend on Render / Railway:** Create a Web Service pointing to `backend/`, install `requirements.txt`, run `uvicorn main:app --host 0.0.0.0 --port $PORT`, and set `GEMINI_API_KEY`.
- Update `CONFIG.API_BASE_URL` in `frontend/script.js` to your Render URL.

---

## Technology Stack

| Layer    | Technology                     |
|----------|--------------------------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend  | Python, FastAPI, Uvicorn       |
| AI       | Google Gemini 2.5 Flash        |
| Fonts    | Poppins, Inter, JetBrains Mono |
| Icons    | Font Awesome 6, Devicon        |

---

## License

This project is for personal use. Feel free to fork and customize it for your own portfolio.
