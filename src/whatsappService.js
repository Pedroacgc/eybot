const axios = require('axios');
require('dotenv').config();

const { WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_ID } = process.env;

async function sendWhatsAppMessage(toPhoneNumber, messageBody) {
  try {
    const response = await axios({
      method: 'POST',
      url: `https://graph.facebook.com/v20.0/${WHATSAPP_PHONE_ID}/messages`,
      headers: {
        'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      data: {
        messaging_product: 'whatsapp',
        to: toPhoneNumber,
        type: 'text',
        text: {
          body: messageBody,
        },
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error enviando mensaje a WhatsApp:', error.response ? error.response.data : error.message);
    throw error;
  }
}

module.exports = {
  sendWhatsAppMessage
};
