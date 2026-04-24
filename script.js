const LATITUDE = 22.3023; // Hong Kong Observatory
const LONGITUDE = 114.1740;

const weatherCodeMap = {
    0: { desc: 'Clear sky', icon: '☀️' },
    1: { desc: 'Mainly clear', icon: '🌤️' },
    2: { desc: 'Partly cloudy', icon: '⛅' },
    3: { desc: 'Overcast', icon: '☁️' },
    45: { desc: 'Fog', icon: '🌫️' },
    48: { desc: 'Depositing rime fog', icon: '🌫️' },
    51: { desc: 'Light drizzle', icon: '🌧️' },
    53: { desc: 'Moderate drizzle', icon: '🌧️' },
    55: { desc: 'Dense drizzle', icon: '🌧️' },
    56: { desc: 'Light freezing drizzle', icon: '🌧️' },
    57: { desc: 'Dense freezing drizzle', icon: '🌧️' },
    61: { desc: 'Slight rain', icon: '🌧️' },
    63: { desc: 'Moderate rain', icon: '🌧️' },
    65: { desc: 'Heavy rain', icon: '🌧️' },
    66: { desc: 'Light freezing rain', icon: '🌧️' },
    67: { desc: 'Heavy freezing rain', icon: '🌧️' },
    71: { desc: 'Slight snow fall', icon: '❄️' },
    73: { desc: 'Moderate snow fall', icon: '❄️' },
    75: { desc: 'Heavy snow fall', icon: '❄️' },
    77: { desc: 'Snow grains', icon: '❄️' },
    80: { desc: 'Slight rain showers', icon: '🌦️' },
    81: { desc: 'Moderate rain showers', icon: '🌦️' },
    82: { desc: 'Violent rain showers', icon: '⛈️' },
    85: { desc: 'Slight snow showers', icon: '❄️' },
    86: { desc: 'Heavy snow showers', icon: '❄️' },
    95: { desc: 'Thunderstorm', icon: '🌩️' },
    96: { desc: 'Thunderstorm with slight hail', icon: '⛈️' },
    99: { desc: 'Thunderstorm with heavy hail', icon: '⛈️' }
};

function getDayLabel(index) {
    if (index === 0) return 'Yesterday';
    if (index === 1) return 'Today';
    if (index === 2) return 'Tomorrow';
    return '';
}

function formatDate(dateString) {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', options);
}

function createCard(data, index) {
    const codeInfo = weatherCodeMap[data.code] || { desc: 'Unknown', icon: '❓' };
    const label = getDayLabel(index);
    const dateStr = formatDate(data.date);
    
    // Calculate an average for display if needed, or just show max
    const tempMain = ((data.maxTemp + data.minTemp) / 2).toFixed(1);

    return `
        <div class="card">
            <div class="card-header">
                <div class="card-title">${label}</div>
                <div class="card-date">${dateStr}</div>
            </div>
            <div class="weather-icon">${codeInfo.icon}</div>
            <div class="temp-main">${tempMain}°C</div>
            <div class="temp-range">H: ${data.maxTemp.toFixed(1)}°C &nbsp; L: ${data.minTemp.toFixed(1)}°C</div>
            <div class="weather-desc">${codeInfo.desc}</div>
            <div class="details">
                <div class="detail-item">
                    <span class="detail-label">Precip</span>
                    <span class="detail-value">${data.precip} mm</span>
                </div>
            </div>
        </div>
    `;
}

async function fetchWeather() {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FHong_Kong&past_days=1&forecast_days=2`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        const dashboard = document.getElementById('dashboard');
        dashboard.innerHTML = ''; // Clear loader
        
        // Loop exactly 3 times (yesterday, today, tomorrow)
        for (let i = 0; i < 3; i++) {
            const dayData = {
                date: data.daily.time[i],
                code: data.daily.weathercode[i],
                maxTemp: data.daily.temperature_2m_max[i],
                minTemp: data.daily.temperature_2m_min[i],
                precip: data.daily.precipitation_sum[i]
            };
            dashboard.innerHTML += createCard(dayData, i);
        }
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        document.getElementById('dashboard').innerHTML = '<div class="loader">Failed to load data. Please try again.</div>';
    }
}

document.addEventListener('DOMContentLoaded', fetchWeather);
