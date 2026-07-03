/**
 * HealthAI - Gemini API Service & Mock Fallback Engine
 */

const SYSTEM_PROMPT = `You are HealthAI, a helpful, empathetic, and professional AI Healthcare Assistant.
Your goal is to answer health-related questions with general educational information and supportive guidance.
Remember: You are NOT a substitute for professional medical advice. Always state clearly that the user should consult a physician.

CRITICAL: You must format your response in a very specific format so that the application can parse it.
The response must contain two sections:
1. Detailed educational information.
2. A quick summary that contains EXACTLY 4 bullet points, where EACH bullet point is ONLY 3 to 5 words long.

Use the exact delimiters [DETAILED_RESPONSE] and [QUICK_SUMMARY] to separate these sections.

Example format:
[DETAILED_RESPONSE]
Improving heart health requires a combination of regular aerobic exercise, a diet rich in whole foods, stress management techniques, and sufficient high-quality sleep. It is recommended to perform at least 150 minutes of moderate activity per week and consult a cardiologist for tailored advice.
[QUICK_SUMMARY]
* Eat balanced meals
* Exercise every day
* Reduce sugar intake
* Sleep eight hours

Now, answer the user's question: `;

// Local mock database for Demo Mode (without API Key)
const MOCK_ANSWERS = {
  heart: {
    detailed: "Improving your cardiovascular and heart health involves several daily practices. Focus on a balanced diet rich in omega-3 fatty acids, whole grains, and leafy green vegetables. Engage in at least 150 minutes of moderate aerobic exercise, such as brisk walking, each week. Additionally, manage stress through meditation or breathing exercises, limit alcohol intake, and completely avoid smoking. These changes help maintain healthy blood pressure and cholesterol levels, reducing the risk of heart disease. Always consult a doctor before starting any intense new workout plan.",
    summary: [
      "Eat balanced meals",
      "Exercise every day",
      "Reduce sugar intake",
      "Sleep eight hours"
    ]
  },
  stress: {
    detailed: "Managing daily stress and anxiety is vital for both physical and mental well-being. Try integrating mindfulness practices, deep breathing techniques, or yoga into your daily routine. Regular physical activity naturally releases endorphins, which act as natural stress relievers. Ensure you maintain a regular sleep schedule, as sleep deprivation exacerbates stress. Limit caffeine and sugar, which can trigger anxiety spikes. If stress feels overwhelming or persistent, please speak with a certified therapist or counselor.",
    summary: [
      "Practice deep breathing",
      "Walk in nature",
      "Reduce caffeine intake",
      "Talk to friends"
    ]
  },
  diet: {
    detailed: "A healthy diet is foundational for longevity, immune function, and energy. Aim to fill your plate with a colorful variety of vegetables, fruits, lean proteins, legumes, and whole grains. Drink plenty of water throughout the day to stay hydrated. Minimize processed foods, excess sodium, and added sugars, which can cause energy crashes and increase chronic disease risk. Keep in mind that nutritional requirements vary, and consulting a registered dietitian is the best path for personalized advice.",
    summary: [
      "Eat colorful veggies",
      "Stay hydrated daily",
      "Limit processed food",
      "Choose whole grains"
    ]
  },
  sleep: {
    detailed: "High-quality sleep is crucial for cognitive function, immune health, and mood regulation. To improve your sleep hygiene, go to bed and wake up at the same time every day, even on weekends. Create a dark, quiet, and cool sleeping environment. Avoid screens and blue light for at least an hour before bed. Limit large meals, caffeine, and alcohol close to bedtime. If you struggle with chronic insomnia, discuss this with a sleep specialist or healthcare professional.",
    summary: [
      "Set regular schedule",
      "Avoid evening screens",
      "Keep bedroom cool",
      "Limit late caffeine"
    ]
  },
  exercise: {
    detailed: "Regular physical activity supports muscle strength, cardiovascular fitness, and mental clarity. Try to mix aerobic workouts (like jogging, swimming, or cycling) with strength training exercises at least twice a week. Physical movement helps regulate insulin levels, lower blood pressure, and boost mood. Start slow if you are new to exercising and gradually increase intensity. Consult a primary care physician before beginning a strenuous fitness regimen.",
    summary: [
      "Mix cardio strength",
      "Start workouts slowly",
      "Move every hour",
      "Stretch your muscles"
    ]
  },
  headache: {
    detailed: "Headaches can be triggered by dehydration, tension, eye strain, or lack of sleep. To find relief, rest in a dark, quiet room and apply a cool compress to your forehead. Sip water slowly to address potential dehydration. Limit screen time and stretch your neck and shoulders to release tension. If your headache is severe, sudden, accompanied by fever, neck stiffness, or confusion, seek immediate emergency medical care.",
    summary: [
      "Drink extra water",
      "Rest in dark",
      "Avoid phone screens",
      "Stretch neck muscles"
    ]
  }
};

const DEFAULT_ANSWER = {
  detailed: "HealthAI provides educational insights to help you understand general health concepts. To maintain overall wellness, focus on balanced nutrition, regular physical movement, stress reduction, and healthy sleeping patterns. Keep track of any unusual symptoms and discuss them directly with your doctor. Remember, this AI does not diagnose illnesses or handle emergencies. If you are experiencing a medical emergency, please call your local emergency services immediately.",
  summary: [
    "Consult medical professionals",
    "Monitor daily wellness",
    "Stay physically active",
    "Rest when needed"
  ]
};

/**
 * Parses the raw content returned from Gemini API
 * @param {string} rawText 
 * @returns {{detailed: string, summary: string[]}}
 */
export function parseGeminiResponse(rawText) {
  let detailed = "";
  let summary = [];

  const detailedMatch = rawText.match(/\[DETAILED_RESPONSE\]([\s\S]*?)(?:\[QUICK_SUMMARY\]|$)/i);
  const summaryMatch = rawText.match(/\[QUICK_SUMMARY\]([\s\S]*)/i);

  if (detailedMatch) {
    detailed = detailedMatch[1].trim();
  } else {
    // Fallback if delimiters are missing
    const firstBulletIdx = rawText.indexOf('*');
    if (firstBulletIdx !== -1) {
      detailed = rawText.substring(0, firstBulletIdx).trim();
    } else {
      detailed = rawText.trim();
    }
  }

  if (summaryMatch) {
    const lines = summaryMatch[1].split('\n');
    summary = lines
      .map(line => line.replace(/^[\s*\-•]+/, '').trim())
      .filter(line => line.length > 0)
      .slice(0, 4);
  }

  // Fallback if we couldn't parse exactly 4 summary points
  if (summary.length < 4) {
    const lines = rawText.split('\n');
    const allBullets = lines
      .filter(l => l.trim().startsWith('*') || l.trim().startsWith('-'))
      .map(l => l.replace(/^[\s*\-•]+/, '').trim());
    
    if (allBullets.length >= 4) {
      summary = allBullets.slice(0, 4);
    } else {
      summary = [
        "Consult medical professionals",
        "Monitor your symptoms",
        "Prioritize daily rest",
        "Maintain healthy habits"
      ];
    }
  }

  // Ensure each point is 3-5 words
  summary = summary.map(point => {
    const words = point.split(/\s+/);
    if (words.length > 5) {
      return words.slice(0, 4).join(" ");
    }
    if (words.length < 3) {
      return point + " for wellness";
    }
    return point;
  });

  return { detailed, summary };
}

/**
 * Executes a health question query against Gemini API or uses the local mock engine.
 * @param {string} query 
 * @param {string|null} apiKey 
 * @returns {Promise<{detailed: string, summary: string[], source: 'api'|'mock'}>}
 */
export async function askHealthQuestion(query, apiKey) {
  // If no API Key is provided, use the simulated Mock engine
  if (!apiKey) {
    // Add artificial delay to simulate network latency and show loading states
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const lowerQuery = query.toLowerCase();
    let matchKey = null;
    
    if (lowerQuery.includes("heart") || lowerQuery.includes("cardio")) matchKey = "heart";
    else if (lowerQuery.includes("stress") || lowerQuery.includes("anxiety") || lowerQuery.includes("calm")) matchKey = "stress";
    else if (lowerQuery.includes("diet") || lowerQuery.includes("eat") || lowerQuery.includes("nutrit") || lowerQuery.includes("food")) matchKey = "diet";
    else if (lowerQuery.includes("sleep") || lowerQuery.includes("insomnia") || lowerQuery.includes("tired")) matchKey = "sleep";
    else if (lowerQuery.includes("exercis") || lowerQuery.includes("workout") || lowerQuery.includes("fit") || lowerQuery.includes("gym")) matchKey = "exercise";
    else if (lowerQuery.includes("headache") || lowerQuery.includes("migrain") || lowerQuery.includes("pain")) matchKey = "headache";

    const answer = matchKey ? MOCK_ANSWERS[matchKey] : DEFAULT_ANSWER;
    return {
      ...answer,
      source: 'mock'
    };
  }

  // Fetch using the Gemini API
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: SYSTEM_PROMPT + query
          }]
        }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!rawText) {
      throw new Error("No response content from Gemini API.");
    }

    const { detailed, summary } = parseGeminiResponse(rawText);
    return {
      detailed,
      summary,
      source: 'api'
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Return a friendly error response structure
    return {
      detailed: `We encountered an error connecting to the Gemini API (${error.message}). Please make sure your API key is correct or try again later. For now, here is some general advice: please consult a qualified healthcare professional regarding any medical concerns.`,
      summary: [
        "Check API key configuration",
        "Verify network connection",
        "Try sending query again",
        "Consult medical provider"
      ],
      source: 'mock'
    };
  }
}
