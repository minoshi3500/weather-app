const form = document.querySelector('form');
const input = document.querySelector('input');
const list = document.querySelector('.cities');
const msg = document.querySelector('.msg');

const locationName = document.querySelector('#location-name');
const locationWeather = document.querySelector('#location-weather');

const forecastContainer = document.querySelector('#forecast-container');

const weatherBackground = document.querySelector('#weather-background');

const weatherAnimation = document.querySelector('#weather-animation');

const apiKey = "0e4f7597d2ba96adcd49d87b5816a1bd";

navigator.geolocation.getCurrentPosition(
    function(position) {

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        console.log("Latitude: ", latitude);
        console.log("Longitude: ", longitude);

        const url = 
            "https://api.openweathermap.org/data/2.5/weather?lat="
            + latitude
            + "&lon="
            + longitude
            + "&appid="
            + apiKey
            + "&units=metric";

        fetch(url)
            .then(response => response.json())
            .then(data => {

                console.log("LOCATION WEHATHER:", data);

                locationName.textContent = data.name;

                const weatherType = data.weather[0].main.toLowerCase();

                weatherBackground.className = weatherType;

                console.log("CURRENT WEATHER TYPE:", weatherType);

                if(weatherType === "rain") {
                    weatherAnimation.setAttribute(
                        'src',
                        'https://lottie.host/fabf4c73-f236-4357-a1b1-4d00e4ad4654/yYj1c7myZZ.lottie'
                    );
                }else if (weatherType === "sunny") {
                    weatherAnimation.setAttribute(
                        'src',
                        'https://lottie.host/b32ce4bb-7c16-42c3-ac58-e7c8483ff92f/XPbIbx9yeU.lottie'
                    );
                }else if (weatherType === "clouds") {
                    weatherAnimation.setAttribute(
                        'src',
                        'https://lottie.host/e6f82a57-4e6e-44d2-a2b0-d46e28f2a9e9/yTSVLfZLpR.lottie'
                    );
                }else if (weatherType === "snow") {
                    weatherAnimation.setAttribute(
                        'src',
                        'https://lottie.host/d6a8daf8-2b56-4c67-b84d-06bca6dae866/9eTcrKbYod.lottie'
                    );
                }else if (weatherType === "windy") {
                    weatherAnimation.setAttribute(
                        'src',
                        'https://lottie.host/19368ff2-a5ad-495a-981f-4ef0859f5c51/oD8q4XVtLP.lottie'
                    );
                }

                locationWeather.innerHTML = `
                    <h3>${Math.round(data.main.temp)}°C</h3>
                    <p>${data.weather[0].description}</p>
                `;
            })
            .catch(error => {

                console.error(error);
                locationName.textContent = "Unable to get weather.";

            });

        const forecastUrl =
            "https://api.openweathermap.org/data/2.5/forecast?lat="
            + latitude
            + "&lon="
            + longitude
            + "&appid="
            + apiKey
            + "&units=metric";

        fetch(forecastUrl)
            .then(response => response.json())
            .then(data => {

                console.log("FORECAST DATA:", data);

                const forecast = data.list;

                const timezoneOffset = data.city.timezone;

                const today = new Date(Date.now() + timezoneOffset * 1000);

                const todayDate = today.toISOString().split('T')[0];

                const todayForecast = forecast.filter(item => {

                    const forecastDate = new Date((item.dt + timezoneOffset)* 1000);

                    const forecastDateString = forecastDate
                        .toISOString()
                        .split('T')[0];

                    return forecastDate.toLocaleDateString() === today.toLocaleDateString();
                });

                console.log("TODAY'S FORECAST:", todayForecast);

                const todayLabels = todayForecast.map(item => {
                    const date = new Date(item.dt * 1000);

                    return date.toLocaleTimeString([], {
                        hour: 'numeric',
                        minute: '2-digit'
                    });
                });

                const todayTemps = todayForecast.map(item => item.main.temp);

                console.log("CHART LABELS:", todayLabels);
                console.log("CHART TEMPERATURES:", todayTemps);

                const chartCanvas = document.querySelector('#today-chart');

                new Chart(chartCanvas, {
                    type: 'line',

                    data: {
                        labels: todayLabels,

                        datasets: [{
                            label: 'Temperature',
                            data: todayTemps,

                            borderWidth: 3,
                            tension: 0.4,
                            fill: false,

                            pointRadius: 6,
                            pointHoverRadius: 6
                        }]
                    },

                    options: {
                        responsive: true,
                        maintainAspectRatio: false,

                        plugins: {
                            legend: {
                                display: false
                            },

                            tooltip: {
                                 callbacks: {
                                    label: function(context) {
                                        return `${context.parsed.y}°C`;
                                    }
                                }
                            }
                        },

                        scales: {
                            y: {
                                ticks: {
                                    callback: value => `${value}°C`
                                },

                                grid: {
                                    color: 'rgba(0, 0, 0, 0.05)'
                                }
                            },

                            x: {
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });

                const dailyForecastData = {};

                forecast.forEach(item => {

                    const date = new Date((item.dt + timezoneOffset) * 1000);
                    const day = date.toISOString().split('T')[0];

                    const temperature = Math.round(item.main.temp);

                    if (!dailyForecastData[day]) {
                        dailyForecastData[day] = {
                            temperatures: [],
                            weather: item.weather[0]
                        };
                    }

                    dailyForecastData[day].temperatures.push(temperature);

                });

                console.log("DAILY TEMPERATURES:", dailyForecastData);

            

            const dailyForecast = [];
            for (const day in dailyForecastData) {

                const temperatures = dailyForecastData[day].temperatures;
                const weather = dailyForecastData[day].weather;

                const total = temperatures.reduce((sum, temp) => sum + temp, 0);

                const average = total / temperatures.length;

                const high = Math.max(...temperatures);
                const low = Math.min(...temperatures);

                    dailyForecast.push({
                        day: day,
                        temperature: Math.round(average),
                        high: Math.round(high),
                        low: Math.round(low),
                        description: weather.description,
                        icon: weather.icon
                    });
                }

                console.log("DAILY FORECAST:", dailyForecast);

                const fiveDayForecast = dailyForecast.slice(0, 5);

                forecastContainer.innerHTML = "";

                fiveDayForecast.forEach((item, index) => {

                    const forecastCard = document.createElement('div');

                    forecastCard.classList.add('forecast-card');

                    const icon = `https://openweathermap.org/img/wn/${item.icon}@2x.png`;

                    forecastCard.innerHTML = `
                        <h3>${index === 0 ? "Today" : item.day}</h3>

                        <img
                            class="forecast-icon"
                            src="${icon}"
                            alt="${item.description}"
                        >

                        <div class="forecast-temperature">${item.temperature}°C</div>

                        <p>${item.description}</p>

                        <p>
                            ↓ ${item.low}°C
                            ↑ ${item.high}°C
                        </p>
                    `;

                    forecastContainer.appendChild(forecastCard);
                });

            })
                
            .catch(error => {
                console.error("Forecast Error:", error);
            });

    },    

    
    function(error){
        console.error(error);
        locationName.textContent = "Unable to retrieve your location.";
    }

);



form.addEventListener('submit', function(event) {

    event.preventDefault();

    const city = input.value.trim();

    if (city === ""){
        msg.textContent = "Please enter a city.";
        return;
    }

    const url =  "https://api.openweathermap.org/data/2.5/weather?q=" 
          + encodeURIComponent(city) 
          + "&appid=" 
          + apiKey 
          + "&units=metric";


    console.log("City: " ,city);
    console.log("URL: " ,url);

    msg.textContent = "Loading...";


    fetch(url)
        .then(async response => {

            console.log("STATUS: ", response.status);

            const data = await response.json();

            console.log("API RESPONSE: ", data);

            if (!response.ok) {
                throw new Error(data.message);
            }

            return data;
        })

        .then(data => {

            msg.textContent = "";
            input.value = "";

            const existingCities = document.querySelectorAll('.city');

            for (const existingCity of existingCities) {
                if (existingCity.dataset.city.toLowerCase() === data.name.toLowerCase()) {
                    msg.textContent = "City already added.";
                    return;
                }
            }

            console.log(data);

            const li = document.createElement('li');

            li.classList.add('city');

            li.dataset.city = data.name;

            const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            
            const sunrise = new Date(data.sys.sunrise * 1000);
            const sunset = new Date(data.sys.sunset * 1000);

            const sunriseTime = sunrise.toLocaleTimeString([], { 
                hour: '2-digit',
                minute: '2-digit',
            });
            
            const sunsetTime = sunset.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            });

            function getWindDirection(degrees) {
                const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
                const index = Math.round(degrees / 45) % 8;
                return directions[index];
            }

            const windDirection = getWindDirection(data.wind.deg);

            li.innerHTML = `
                <h2>${data.name}</h2>
                
                <img
                    class="weather-icon"
                    src="${icon}"
                    alt="${data.weather[0].description}"
                >
                
                <div class="temperature">
                    ${Math.round(data.main.temp)}°C
                </div>

                <p>${data.weather[0].description}</p>

                <p>Feels like: ${Math.round(data.main.feels_like)}°C</p>
                
                <p>Humidity: ${data.main.humidity}%</p>

                <p>Wind: ${data.wind.speed} m/s ${windDirection}</p>

                <p>Sunrise: ${sunriseTime}</p>
                <p>Sunset: ${sunsetTime}</p>

                <p>
                    ↓ ${Math.round(data.main.temp_min)}°C
                    ↑ ${Math.round(data.main.temp_max)}°C
                </p>


                <button class="remove-city">Remove</button>
            `;

            list.appendChild(li);

            const removeButton = li.querySelector('.remove-city');

            removeButton.addEventListener('click', function() {
                li.remove();
            });

        })

        .catch(error => {
            console.error(error);

            msg.textContent = error.message;
        });



   
    
    });
