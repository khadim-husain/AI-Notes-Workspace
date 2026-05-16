const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");
dotenv.config({ path: "backend/.env" });

async function testAI() {
  try {
    console.log("Testing AI with Key:", process.env.GEMINI_API_KEY ? "PRESENT" : "MISSING");
    console.log("Model:", process.env.GEMINI_MODEL);
    
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
    
    const result = await model.generateContent("Hello, are you working?");
    const response = await result.response;
    console.log("✅ Success! AI Response:", response.text());
  } catch (error) {
    console.error("❌ AI Test Failed!");
    console.error("Error Message:", error.message);
    if (error.response) {
      console.error("Status:", error.response.status);
    }
  }
}

testAI();
