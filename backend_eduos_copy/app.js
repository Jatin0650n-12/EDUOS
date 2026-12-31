const express = require('express')
require('dotenv').config();
const http = require('http');
const cors = require('cors');
const db = require('./database/db')



const authRoutes = require('./routes/auth-routes');
const fileRoutes = require('./routes/file-routes');
const extractRoutes = require('./routes/extract-route');
const skillRoutes = require('./routes/skill-routes');



const Groq = require("groq-sdk");
require('dotenv').config();
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const groq = new Groq({
  apiKey: GROQ_API_KEY
});
const requireAccount = require('./middlewares/resume-owner');
const app = express()
app.get("/", (req, res) => {
  res.send("EDUOS Backend is running 🚀");
});
db();



app.use(cors());
app.use(express.json());
app.get('/api/session', requireAccount, (req,res) => res.json({signedIn:true}));
app.use('/api/auth' ,  authRoutes);
app.use('/api/private/files' ,  fileRoutes);
app.use('/api/private/extract' ,  extractRoutes);
app.use('/api/skills', requireAccount, skillRoutes);


app.use('/quiz', require('./routes/quiz'));

app.post("/roadmap/generate", requireAccount, async (req, res) => {

  const { role, accuracy, strongSkills, mediumSkills, weakSkills } = req.body;

  const prompt = `
Generate a personalized 8 week learning roadmap for ${role}.

Accuracy: ${accuracy}
Strong Skills: ${(strongSkills || []).join(",")}
Medium Skills: ${(mediumSkills || []).join(",")}
Weak Skills: ${(weakSkills || []).join(",")}

IMPORTANT RULES:
Return ONLY valid JSON.
Do not include explanations.
Do not include markdown.
Structure must be:

[
  {
    "week": 1,
    "focus_skill": "skill name",
    "learning_topics": ["topic1","topic2"],
    "practice_task": ["task1","task2"]
  }
]
`;

  try {

    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }]
    });

    let roadmapText = response.choices[0].message.content;

    // Remove markdown if present
    roadmapText = roadmapText.replace(/```json|```/g, "");

    // Extract JSON object or array
    const match = roadmapText.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);

    if (!match) {
      return res.status(500).json({
        error: "Invalid AI response format"
      });
    }

    // Parse JSON safely
    const roadmapJSON = JSON.parse(match[0]);

    // Ensure response is array
    const roadmapArray = Array.isArray(roadmapJSON)
      ? roadmapJSON
      : Object.values(roadmapJSON);

    res.json({
      roadmap: roadmapArray
    });

  } catch (err) {

    console.error(err.response?.data || err.message || err);

    res.status(500).json({
      error: "AI generation failed",
      details: err.message
    });

  }

});

app.post('/copilot/ask', requireAccount, require('./controllers/copilot'));

const port = process.env.PORT || 5010;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});