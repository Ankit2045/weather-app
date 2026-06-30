import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = "e14378bb0090d37b5eb0f95d77a16cec";
const apiURL = "https://api.openweathermap.org/data/2.5/weather?&units=metric&q=";
const searchBox = document.querySelector(".search input");
const searchBtn = document.querySelector(".search button");
const weatherIcon = document.querySelector(".weather-icon");

async function checkWeather(city) {
    if (!city) return; 
    
    const response = await fetch(apiURL + city + `&appid=${apiKey}`);
    var data = await response.json();
    console.log(data);
    
    const cityName = data.name;
    const tempVal = Math.round(data.main.temp);
    const humidityVal = data.main.humidity;
    const windVal = data.wind.speed;

    document.querySelector(".city").innerHTML = cityName;
    document.querySelector(".temp").innerHTML = tempVal + "°C";
    document.querySelector(".humidity").innerHTML = humidityVal + "%";
    document.querySelector(".wind").innerHTML = windVal + "km/h";

    if (data.weather[0].main == "Clouds") { weatherIcon.src = "images/clouds.png"; }
    else if (data.weather[0].main == "Rain") { weatherIcon.src = "images/rain.png"; }
    else if (data.weather[0].main == "Clear") { weatherIcon.src = "images/clear.png"; }
    else if (data.weather[0].main == "Drizzle") { weatherIcon.src = "images/drizzle.png"; }
    else if (data.weather[0].main == "Humidity") { weatherIcon.src = "images/humidity.png"; }
    else if (data.weather[0].main == "Mist") { weatherIcon.src = "images/mist.png"; }
    else if (data.weather[0].main == "Snow") { weatherIcon.src = "images/snow.png"; }
    
    document.querySelector(".weather").style.display = "block";

    getAIRecommendations(cityName, tempVal, humidityVal, windVal);
}

async function getAIRecommendations(city, temp, humidity, wind) {
    // FIX: Ask for the key right here, only when an active request runs
    const userKey = prompt("Please enter your Gemini API Key to view AI recommendations:");
    if (!userKey) {
        console.warn("AI recommendation skipped: No API Key provided.");
        return;
    }

    const ai = new GoogleGenerativeAI(userKey);
    const model = ai.getGenerativeModel({
        model: "gemini-2.5-flash",
        generationConfig: { responseMimeType: "application/json" }
    });

    const promptText = `
    You are an AI weather advisor for the Weather Point application.
    Current Weather:
    City: ${city}
    Temperature: ${temp}°C
    Humidity: ${humidity}%
    Wind Speed: ${wind} km/h

    Generate a weather advisory using this exact JSON schema:
    {   
      "summary": "One-sentence weather summary.",
      "wear": "Recommended clothing.",
      "carry": "Recommended items to carry.",
      "activity": "One suitable outdoor or indoor activity.",
      "health": "One health or safety recommendation.",
      "travel": "One travel-related recommendation.",
      "severity": "low | medium | high"
    }
    Requirements:
    - Keep every value concise (maximum 15 words).
    - Return only valid JSON.
    `;

    try {
        const response = await model.generateContent(promptText);
        const jsonText = response.response.text();
        const recommendations = JSON.parse(jsonText);
        console.log("AI Recommendations:", recommendations);
        
        updateAIUI(recommendations);
    } catch (error) {
        console.error("AI Error:", error);
    }
}

function updateAIUI(data) {
    const aiContainer = document.getElementById("ai-box");
    if (!aiContainer) {
        console.error("Element with id 'ai-box' not found in HTML!");
        return;
    }
    
    aiContainer.innerHTML = `
      <div class="ai-card" style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.2); border-radius: 20px; color: #fff; font-family: sans-serif;">
        <h3 style="margin-top:0;">🤖 AI Insights: ${data.summary}</h3>
        <p style="margin: 5px 0;"><strong>👕 Wear:</strong> ${data.wear}</p>
        <p style="margin: 5px 0;"><strong>🎒 Carry:</strong> ${data.carry}</p>
        <p style="margin: 5px 0;"><strong>🏃 Activity:</strong> ${data.activity}</p>
        <p style="margin: 5px 0;"><strong>🏥 Health:</strong> ${data.health}</p>
      </div>
    `;
}

searchBtn.addEventListener("click", () => {
    checkWeather(searchBox.value);
});