import Groq from "groq-sdk";
import dotenv from "dotenv";
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY }); 

async function checkModels() {
  try {
    const response = await groq.models.list();
    console.log("🎉 Aapki API key par strictly yeh models allowed hain:\n");
    response.data.forEach(model => {
      console.log(`👉 ${model.id}`);
    });
  } catch (error) {
    console.error("Error:", error.message);
  }
}
checkModels();