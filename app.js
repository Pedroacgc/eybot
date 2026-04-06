const express = require('express');
const dotenv = require('dotenv');
const { getChatGPTResponse } = require('./src/openaiService');
const { sendWhatsAppMessage } = require('./src/whatsappService');

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// Verifica si la API está viva
app.get('/', (req, res) => {
  res.send('WhatsApp ChatGPT Bot is running!');
});

// Endpoint GET para la verificación de Webhooks de Meta
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('WEBHOOK VERIFICADO CORRECTAMENTE');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

// Endpoint POST para recibir mensajes de WhatsApp entrantes
app.post('/webhook', async (req, res) => {
  try {
    const body = req.body;

    // Verificar que viene de WhatsApp API
    if (body.object) {
      if (
        body.entry &&
        body.entry[0].changes &&
        body.entry[0].changes[0] &&
        body.entry[0].changes[0].value.messages &&
        body.entry[0].changes[0].value.messages[0]
      ) {
        let phoneNumber = body.entry[0].changes[0].value.contacts[0].wa_id;
        let messageType = body.entry[0].changes[0].value.messages[0].type;

        // Solo respondemos a mensajes de texto en esta demo
        if (messageType === 'text') {
          let userMessage = body.entry[0].changes[0].value.messages[0].text.body;
          console.log(`Mensaje entrante de ${phoneNumber}: ${userMessage}`);

          // Mandar rápidamente el status 200 a Meta
          res.sendStatus(200);

          // Obtener respuesta de ChatGPT
          const chatGPTReply = await getChatGPTResponse(userMessage, phoneNumber);
          console.log(`Respuesta de ChatGPT: ${chatGPTReply}`);

          // Enviar respuesta vía WhatsApp
          await sendWhatsAppMessage(phoneNumber, chatGPTReply);
          console.log('Mensaje enviado a WhatsApp con éxito.');

        } else {
          res.sendStatus(200);
        }
      } else {
        res.sendStatus(200);
      }
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    console.error('Error procesando webhook entrante:', error);
    if (!res.headersSent) {
      res.sendStatus(500);
    }
  }
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en puerto ${PORT}`);
  console.log('Esperando eventos de webhook...');
});
