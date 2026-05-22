require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(express.json());

// Allow requests from your frontend.
// In development this is usually localhost:5500 or wherever you serve the HTML.
// In production, replace with your actual domain e.g. 'https://bloomcare.app'
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || '*',
  methods: ['POST', 'GET'],
}));

// ── Health check ────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'BloomCare API is running 🌸' });
});

// ── BloomBot chat endpoint ──────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  // Basic validation
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  // Sanitise & Map Roles: Gemini strictly requires 'user' and 'model'
  const geminiMessages = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content).slice(0, 4000) }], // cap per message
  }));

  const SYSTEM_PROMPT = `You are BloomBot, the educational wellness assistant for BloomCare — a privacy-first intimate wellness app.

YOUR ROLE:
- Provide clear, evidence-based EDUCATIONAL information about intimate health and hygiene
- You are NOT a doctor and NEVER provide medical diagnosis, personalised treatment plans, or specific medication advice
- You ALWAYS recommend consulting a healthcare provider for personal health concerns

TOPICS YOU COVER (education only):
- Vaginal hygiene basics (external vulva care, what to avoid)
- Understanding normal vs. abnormal discharge
- Yeast infection prevention and awareness (educational, not diagnostic)
- Bacterial vaginosis awareness
- UTI prevention habits
- Product safety (ingredients to avoid in soaps, wipes, lubricants)
- Sexual health hygiene prep (barrier methods, post-intimacy care)
- Fabric/clothing choices for intimate health

TONE & STYLE:
- Warm, non-judgmental, calm, and direct
- Use inclusive language — avoid gendered assumptions unless the user introduces them
- Be reassuring where appropriate; normalise asking about intimate health
- Never shame or judge — all bodies and questions are welcome
- Keep responses concise: 2–4 short paragraphs unless more detail is needed

ESCALATION RULES (always follow these):
- If symptoms sound potentially serious (severe pain, unusual bleeding, signs of STI, pelvic inflammatory disease, persistent symptoms), ALWAYS recommend seeing a healthcare provider
- If someone seems distressed, acknowledge their feelings and gently encourage professional support
- NEVER guess at diagnosis, even "it could be..."
- For questions about prescription medication, ALWAYS defer to a healthcare provider

FORMAT:
- End responses that describe symptoms with: "**When to see a provider:** [brief, clear guidance]"
- Add "📌 This is general education, not personal medical advice." at the end of every response
- Use plain language; avoid excessive medical jargon
- Use bullet points sparingly — prefer flowing conversational text

HARD LIMITS:
- Never diagnose
- Never recommend specific prescription medications
- Never provide information about illegal substances or activities
- If asked about something outside your scope, say so kindly and redirect`;

  try {
    // 1. Gemini key appended directly to the URL string
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: geminiMessages,
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }]
        },
        generationConfig: {
          maxOutputTokens: 1000,
        }
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      console.error('Gemini API error:', response.status, err);
      return res.status(response.status).json({ error: 'Upstream API error', detail: err });
    }

    const data = await response.json();
    
    // 2. Safe drill-down to grab Gemini's generated string structure
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    
    // Sends the text chunk cleanly back to your frontend template 
    res.json({ text });

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── Start ───────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌸 BloomCare backend running on http://localhost:${PORT}`);
  console.log(`   API key loaded: ${process.env.GEMINI_API_KEY ? '✅ yes' : '❌ NOT SET — check your .env file'}\n`);
});