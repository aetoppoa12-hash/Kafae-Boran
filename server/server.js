import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// อ่านจาก .env
const CHANNEL_ACCESS_TOKEN = "GTkvAePOchggvbqlY2hkKeBELTRs077pZWRL58TH8/g7ubT7CTbFb12Bo4vRNN0daXWlIo5gYys8x+fzIZTfcTnGM3793ed0iMfcp7bCpjZPDaJXw96nCQyh9RlKfSKYGgHNqCNLpWB2pbtZ9k5ydQdB04t89/1O/w1cDnyilFU=";
// รับ JSON จาก webhook
app.use(express.json());

// Endpoint สำหรับ LINE Pay webhook
app.post("/linepay-webhook", async (req, res) => {
  const event = req.body;
  console.log("Received webhook:", event);

  // ตัวอย่างตรวจสอบสถานะ (ต้องเช็ก field จริงจาก LINE Pay)
  if (event.transactionStatus === "SUCCESS") {
    const userId = event.userId; // ต้องมั่นใจว่า webhook ส่ง userId มาจริง

    try {
      await sendLineMessage(userId, "✅ ชำระเงินสำเร็จ ขอบคุณค่ะ");
      console.log("Sent LINE message to user:", userId);
    } catch (err) {
      console.error("Error sending LINE message:", err);
    }
  }

  // ตอบ webhook ด้วย 200 OK
  res.sendStatus(200);
});

// ฟังก์ชันส่งข้อความ LINE
async function sendLineMessage(userId, text) {
  const res = await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${CHANNEL_ACCESS_TOKEN}`
    },
    body: JSON.stringify({
      to: userId,
      messages: [{ type: "text", text }]
    })
  });

  const data = await res.json();
  console.log("LINE API response:", data);
}

// เริ่มเซิร์ฟเวอร์
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

// LINE Pay Webhook
app.post("/linepay-webhook", async (req, res) => {
  const event = req.body;
  console.log("Received webhook:", event);

  const status = event.transactionStatus || event.data?.transactionStatus;
  const userId = event.userId || event.data?.userId;

  if (status === "SUCCESS" && userId) {
    try {
      await sendLineMessage(userId, "✅ ชำระเงินสำเร็จ ขอบคุณค่ะ");
      console.log("Sent LINE message to user:", userId);
    } catch (err) {
      console.error("Error sending LINE message:", err);
    }
  }

  res.sendStatus(200);
});

// LINE Bot Webhook
app.post("/linebot-webhook", async (req, res) => {
  const events = req.body.events;

  for (const event of events) {
    if (event.type === "message" && event.message.type === "text") {
      const userId = event.source.userId; // ดึง userId จริง
      const userMessage = event.message.text;

      console.log("UserId จริง:", userId);
      console.log("ข้อความจาก user:", userMessage);

      // ส่งข้อความตอบกลับตัวอย่าง
      await sendLineMessage(userId, `คุณพิมพ์ว่า: ${userMessage}`);
    }
  }

  res.sendStatus(200);
});
