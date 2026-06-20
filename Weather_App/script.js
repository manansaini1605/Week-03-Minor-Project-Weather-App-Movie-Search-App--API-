const API_KEY = "975c4e63e3bdd6ac7d36f9d8bb59f878";
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const alertBox = document.getElementById("alert");
const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");
const temp = document.getElementById("temp");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");

// Show alert message
const showAlert = (message) => {
  alertBox.textContent = message;
  alertBox.classList.add("show");
  weatherCard.classList.add("hidden");
};

// Hide alert
const hideAlert = () => {
  alertBox.textContent = "";
  alertBox.classList.remove("show");
};

// Fetch weather data using async/await
const fetchWeather = async (city) => {
  try {
    const response = await fetch(
      `${API_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`
    );

    if (!response.ok) {
      if (response.status === 404) throw new Error("City not found. Please try again.");
      if (response.status === 401) throw new Error("Invalid API key.");
      throw new Error("Unable to fetch weather data.");
    }

    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    showAlert(error.message);
  }
};

// Display weather using destructuring & template literals
const displayWeather = (data) => {
  const {
    name,
    sys: { country },
    weather: [{ description, icon }],
    main: { temp: temperature, feels_like, humidity: hum, pressure: press },
    wind: { speed },
    visibility: vis,
  } = data;

  hideAlert();
  weatherCard.classList.remove("hidden");

  cityName.textContent = `${name}, ${country}`;
  condition.textContent = description;
  weatherIcon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  temp.textContent = `${Math.round(temperature)}°C`;
  feelsLike.textContent = `${Math.round(feels_like)}°C`;
  humidity.textContent = `${hum}%`;
  wind.textContent = `${speed} m/s`;
  pressure.textContent = `${press} hPa`;
  visibility.textContent = `${(vis / 1000).toFixed(1)} km`;
};

// Handle search action
const handleSearch = () => {
  const city = cityInput.value.trim();
  if (!city) {
    showAlert("Please enter a city name.");
    return;
  }
  fetchWeather(city);
};

// Event Listeners
searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});
