const { OpenAI } = require('openai');
require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function getChatGPTResponse(message, phoneNumber) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "Eres un asistente virtual muy útil para WhatsApp. Responde de manera concisa y amigable."
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 150,
      temperature: 0.7,
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error al comunicarse con OpenAI:', error);
    return "Lo siento, tuve un problema al procesar tu mensaje. Intenta de nuevo más tarde.";
  }
}

module.exports = {
  getChatGPTResponse
};
