
const API_KEY = window.WEATHER_API_KEY;

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const cityName = document.getElementById("city-name");
const forecastContainer = document.getElementById("forecast-container");


// CURRENT WEATHER FUNCTION

async function getWeather(city) {

    try {

        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("City not found or API request failed");
        }

        const data = await response.json();

        cityName.textContent = data.name;

        document.getElementById("temperature").textContent =
            Math.round(data.main.temp) + "°C";

        document.getElementById("humidity").textContent =
            data.main.humidity + "%";

        document.getElementById("wind-speed").textContent =
            data.wind.speed + " m/s";

        document.getElementById("feels-like").textContent =
            Math.round(data.main.feels_like) + "°C";

        document.getElementById("description").textContent =
            data.weather[0].description;

        document.querySelector(".weather-icon img").src =
            `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    }
    catch (error) {

        alert(error.message);
        console.log(error);

    }
}


// FIVE DAY FORECAST FUNCTION

async function getForecast(city) {

    try {

        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to fetch forecast");
        }

        const data = await response.json();

        const dailyForecast = {};

        data.list.forEach(item => {

            const localDate = new Date(
                (item.dt + data.city.timezone) * 1000
            );

            const dateKey = localDate.toISOString().split("T")[0];

            const hour = localDate.getUTCHours();

            const distanceFromNoon = Math.abs(hour - 12);

            if (
                !dailyForecast[dateKey] ||
                distanceFromNoon < dailyForecast[dateKey].distance
            ) {

                dailyForecast[dateKey] = {
                    item: item,
                    distance: distanceFromNoon
                };

            }

        });

        const forecastDays = Object.values(dailyForecast)
            .slice(0, 5)
            .map(entry => entry.item);


        // DISPLAY FORECAST CARDS

        forecastContainer.innerHTML = "";

        forecastDays.forEach(item => {

            const date = new Date(
                (item.dt + data.city.timezone) * 1000
            );

            const day = date.toLocaleDateString("en-US", {
                weekday: "short",
                timeZone: "UTC"
            });

            const temperature = Math.round(item.main.temp);

            const icon = item.weather[0].icon;

            const description = item.weather[0].description;

            const card = document.createElement("div");

            card.classList.add("forecast-card");

            card.innerHTML = `
                <p>${day}</p>

                <img
                    src="https://openweathermap.org/img/wn/${icon}.png"
                    alt="${description}"
                >

                <h3>${temperature}°C</h3>
            `;

            forecastContainer.appendChild(card);

        });

    }
    catch (error) {

        console.log(error);
        forecastContainer.textContent = "Unable to load forecast.";

    }

}


// SEARCH BUTTON EVENT

searchBtn.addEventListener("click", function() {

    const city = cityInput.value.trim();

    if (city === "") {

        alert("Please enter a city name");
        return;

    }

    getWeather(city);

    getForecast(city);

});
