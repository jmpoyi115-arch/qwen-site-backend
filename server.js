require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.post('/ask', async (req, res) => {
  const { question } = req.body;

  if (!question || typeof question !== 'string') {
    return res.status(400).json({ error: 'Veuillez fournir une question valide.' });
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'user', content: question }
        ],
        temperature: 0.7,
        max_tokens: 1024
      })
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(500).json({ error: 'Erreur API Groq', details: err });
    }

    const data = await response.json();
    res.json({ reply: data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: 'Erreur réseau ou serveur', details: err.message });
  }
});

app.get('/', (req, res) => {
  res.send('<h1>Serveur IA actif ✅</h1><p>Utilisez POST /ask pour poser une question.</p>');
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur IA en marche sur http://localhost:${PORT}`);
});
