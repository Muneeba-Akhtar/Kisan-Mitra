// ==========================================
// KISAN MITRA - MAIN JAVASCRIPT
// ==========================================

const form = document.getElementById("guidanceForm");
const cropSelect = document.getElementById("crop");
const languageSelect = document.getElementById("language");
const questionInput = document.getElementById("question");
const guidanceButton = document.getElementById("guidanceButton");
const statusMessage = document.getElementById("statusMessage");
const resultCard = document.getElementById("resultCard");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");
const speakButton = document.getElementById("speakButton");
const stopButton = document.getElementById("stopButton");

// Empty for local/demo mode.
// Add your backend URL when the Flask backend is deployed.
const API_BASE_URL = "";


// ==========================================
// SCROLL TO ADVISORY SECTION
// ==========================================

function scrollToAdvisory() {
  document.getElementById("advisory").scrollIntoView({
    behavior: "smooth"
  });
}


// ==========================================
// SAMPLE AGRICULTURAL GUIDANCE
// ==========================================

function getSampleGuidance(crop, question, language) {
  const text = question.toLowerCase();
  const hindi = language === "hi";

  if (hindi) {

    if (
      text.includes("कीड़ा") ||
      text.includes("कीट") ||
      text.includes("कीड़े") ||
      text.includes("insect") ||
      text.includes("pest")
    ) {
      return "फसल में कीट की समस्या होने पर पहले पत्तियों, तनों और प्रभावित हिस्सों को ध्यान से देखें। कीट और नुकसान की पहचान किए बिना कीटनाशक का प्रयोग न करें। अपने नजदीकी कृषि विज्ञान केंद्र (KVK) या कृषि विशेषज्ञ से सही पहचान और उपचार की सलाह लें।";
    }

    if (
      text.includes("पानी") ||
      text.includes("सिंचाई") ||
      text.includes("irrigation") ||
      text.includes("water")
    ) {
      return "सिंचाई का निर्णय मिट्टी की नमी, फसल की अवस्था और मौसम को देखकर लें। खेत में पानी जमा न होने दें। अपने क्षेत्र की मौसम जानकारी और स्थानीय कृषि विशेषज्ञ की सलाह के अनुसार सिंचाई करें।";
    }

    if (
      text.includes("पीला") ||
      text.includes("पीली") ||
      text.includes("yellow") ||
      text.includes("पत्ती")
    ) {
      return "पत्तियों का पीला पड़ना पोषक तत्वों की कमी, पानी की समस्या, कीट या रोग के कारण हो सकता है। पहले प्रभावित पत्तियों और पूरे खेत की स्थिति देखें। समस्या की पुष्टि किए बिना खाद या दवा का प्रयोग न करें; कृषि विशेषज्ञ से सलाह लें।";
    }

    return "आपकी फसल की समस्या के लिए सही सलाह देने से पहले लक्षण, फसल की अवस्था और खेत की स्थिति समझना जरूरी है। प्रभावित पौधों की तस्वीर लें और देखें कि समस्या कितने पौधों में है। सटीक पहचान और उपचार के लिए अपने नजदीकी KVK या कृषि विभाग से संपर्क करें।";
  }


  if (
    text.includes("insect") ||
    text.includes("pest") ||
    text.includes("bug") ||
    text.includes("worm")
  ) {
    return "Inspect the affected leaves, stems, and flowers to identify the pest and the extent of damage. Avoid applying pesticides before the pest is identified. Take clear photos and consult your nearest Krishi Vigyan Kendra (KVK) or agricultural extension officer for a suitable treatment.";
  }

  if (
    text.includes("water") ||
    text.includes("irrigation") ||
    text.includes("rain")
  ) {
    return "Check soil moisture, crop growth stage, and the latest local weather forecast before irrigating. Avoid waterlogging and unnecessary irrigation. For a crop-specific schedule, consult your local KVK or agriculture department.";
  }

  if (
    text.includes("yellow") ||
    text.includes("leaf") ||
    text.includes("leaves")
  ) {
    return "Yellowing leaves can result from nutrient deficiencies, excess or insufficient water, pests, or disease. Examine affected plants and check whether the issue is spreading. Do not apply fertilizer or pesticides without identifying the cause; consult a local agricultural expert.";
  }

  const cropNames = {
    wheat: "wheat",
    mango: "mango",
    mustard: "mustard",
    potato: "potato",
    other: "crop"
  };

  const cropName = cropNames[crop] || "crop";

  return `For your ${cropName} question, begin by observing the affected plants and recording the symptoms, crop growth stage, and recent weather. Avoid making costly treatment decisions without identifying the cause. For specific recommendations, contact your local KVK or agricultural extension officer. This demonstration does not use live weather data or an AI model.`;
}


// ==========================================
// GET GUIDANCE FROM BACKEND OR DEMO MODE
// ==========================================

async function getGuidance(crop, question, language) {

  if (!API_BASE_URL) {
    return getSampleGuidance(crop, question, language);
  }

  const response = await fetch(`${API_BASE_URL}/api/guidance`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      crop,
      question,
      language
    })
  });

  if (!response.ok) {
    throw new Error("The guidance service is temporarily unavailable.");
  }

  const data = await response.json();

  return data.guidance;
}


// ==========================================
// HANDLE GUIDANCE FORM SUBMISSION
// ==========================================

form.addEventListener("submit", async function (event) {

  event.preventDefault();

  const crop = cropSelect.value;
  const question = questionInput.value.trim();
  const language = languageSelect.value;

  if (!crop || question.length < 3) {
    statusMessage.textContent =
      "Please select a crop and enter your question.";

    return;
  }

  guidanceButton.disabled = true;
  guidanceButton.textContent = "Getting guidance...";

  statusMessage.textContent =
    "Preparing guidance for your question...";

  resultCard.classList.remove("visible");

  try {

    const guidance = await getGuidance(
      crop,
      question,
      language
    );

    resultTitle.textContent =
      language === "hi" ? "आपके लिए सलाह" : "Your guidance";

    resultText.textContent = guidance;

    resultCard.classList.add("visible");

    statusMessage.textContent =
      "Demo guidance generated. Verify important decisions with a local expert.";

  } catch (error) {

    statusMessage.textContent =
      "Could not connect to the guidance service. Please try again.";

    console.error("Guidance error:", error);

  } finally {

    guidanceButton.disabled = false;
    guidanceButton.textContent = "Get Guidance →";

  }

});


// ==========================================
// TEXT-TO-SPEECH
// ==========================================

speakButton.addEventListener("click", function () {

  if (!("speechSynthesis" in window)) {

    statusMessage.textContent =
      "Speech playback is not supported in this browser.";

    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    resultText.textContent
  );

  utterance.lang =
    languageSelect.value === "hi" ? "hi-IN" : "en-IN";

  utterance.rate = 0.9;

  window.speechSynthesis.speak(utterance);

});


// ==========================================
// SPEECH RECOGNITION - VOICE INPUT
// ==========================================

const voiceButton = document.getElementById("km-voice-btn");
const voiceStatus = document.getElementById("km-voice-status");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {

  const recognition = new SpeechRecognition();

  recognition.lang = "hi-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  voiceButton.addEventListener("click", function () {

    recognition.lang =
      languageSelect.value === "hi" ? "hi-IN" : "en-IN";

    voiceStatus.textContent =
      "🎙️ सुन रहे हैं... अब अपना सवाल बोलें।";

    voiceButton.disabled = true;

    try {

      recognition.start();

    } catch (error) {

      voiceStatus.textContent =
        "माइक पहले से चालू है। कृपया एक पल रुकें।";

      voiceButton.disabled = false;

    }

  });


  recognition.onresult = function (event) {

    const transcript = event.results[0][0].transcript;

    questionInput.value = transcript;

    questionInput.dispatchEvent(
      new Event("input", { bubbles: true })
    );

    voiceStatus.textContent =
      "✅ आपका सवाल: " + transcript;

  };


  recognition.onerror = function (event) {

    const messages = {
      "not-allowed": "माइक की अनुमति दें और फिर कोशिश करें।",
      "no-speech": "आवाज़ नहीं मिली। कृपया दोबारा बोलें।",
      "network": "नेटवर्क की समस्या है। इंटरनेट जाँचें।",
      "audio-capture": "माइक नहीं मिला। अपना माइक्रोफोन जाँचें।"
    };

    voiceStatus.textContent =
      messages[event.error] ||
      "आवाज़ पहचान नहीं पाए। दोबारा कोशिश करें।";

  };


  recognition.onend = function () {
    voiceButton.disabled = false;
  };

} else {

  voiceButton.disabled = true;

  voiceStatus.textContent =
    "इस ब्राउज़र में voice input उपलब्ध नहीं है। Chrome में कोशिश करें।";

}


// ==========================================
// STOP AUDIO
// ==========================================

stopButton.addEventListener("click", function () {

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

});


// Stop audio when the page closes
window.addEventListener("beforeunload", function () {

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

});


// ==========================================
// WEATHER DATA
// ==========================================

async function loadKisanMitraWeather() {

  const status = document.getElementById("km-weather-status");

  try {

    const response = await fetch("/weather");

    if (!response.ok) {
      throw new Error("Weather service unavailable");
    }

    const data = await response.json();

    if (!data.available) {
      throw new Error("Live weather is temporarily unavailable");
    }

    document.getElementById("km-temp").textContent =
      data.temperature_c + " °C";

    document.getElementById("km-humidity").textContent =
      data.humidity_percent + "%";

    document.getElementById("km-rain").textContent =
      data.precipitation_mm + " mm";

    document.getElementById("km-wind").textContent =
      data.wind_speed_kmh + " km/h";

    status.textContent =
      "Updated from the weather service · " +
      (data.time || "Latest available observation");

  } catch (error) {

    status.textContent =
      "Weather temporarily unavailable. Please try again.";

    console.error("Kisan Mitra weather:", error);

  }

}

loadKisanMitraWeather();