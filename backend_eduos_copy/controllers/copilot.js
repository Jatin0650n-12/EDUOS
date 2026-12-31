const Groq = require('groq-sdk');

module.exports = async function ask(req, res) {
  const question = req.body?.question;
  if (typeof question !== 'string' || !question.trim() || question.length > 4000)
    return res.status(400).json({ error: 'Enter a question of up to 4,000 characters.' });
  res.set('Cache-Control', 'no-store');
  try {
    const client = new Groq({apiKey:process.env.GROQ_API_KEY, timeout:30000, maxRetries:0});
    const response = await client.chat.completions.create({
      model: process.env.COPILOT_MODEL || 'openai/gpt-oss-20b',
      messages: [
        {role:'system',content:'You are EduOS, a learning copilot. Explain clearly in plain text with a short example when helpful. Match the language of the question.'},
        {role:'user',content:question.trim()}
      ]
    });
    const answer = response.choices[0]?.message.content?.trim();
    if (!answer) throw new Error('Empty response');
    return res.json({answer});
  } catch (err) {
    console.warn('Copilot request failed', err.status || err.name);
    return res.status(502).json({error:'Copilot is temporarily unavailable. Please retry.'});
  }
};
