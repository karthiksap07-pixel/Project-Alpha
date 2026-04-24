import urllib.request
import json
import datetime

def get_current_weather():
    url = "https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=en"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            
            # Extract basic current weather
            temp_data = data.get("temperature", {}).get("data", [])
            hk_temp = next((item["value"] for item in temp_data if item["place"] == "Hong Kong Observatory"), "N/A")
            
            humidity_data = data.get("humidity", {}).get("data", [])
            hk_humidity = next((item["value"] for item in humidity_data if item["place"] == "Hong Kong Observatory"), "N/A")
            
            print(f"--- Current Weather (Hong Kong Observatory) ---")
            print(f"Temperature: {hk_temp}°C")
            print(f"Humidity: {hk_humidity}%")
            
            if "warningMessage" in data and data["warningMessage"]:
                print("Warnings:")
                for warning in data["warningMessage"]:
                    print(f"- {warning}")
                    
    except Exception as e:
        print(f"Error fetching current weather: {e}")

def get_tomorrow_forecast():
    url = "https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=fnd&lang=en"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            
            forecasts = data.get("weatherForecast", [])
            
            # Find the date for tomorrow
            tomorrow = datetime.date.today() + datetime.timedelta(days=1)
            tomorrow_str = tomorrow.strftime("%Y%m%d")
            
            tomorrow_forecast = next((f for f in forecasts if f.get("forecastDate") == tomorrow_str), None)
            
            if tomorrow_forecast:
                print(f"\n--- Forecast for Tomorrow ({tomorrow_forecast.get('forecastDate')}) ---")
                print(f"Weather: {tomorrow_forecast.get('forecastWeather')}")
                print(f"Temperature: {tomorrow_forecast.get('forecastMintemp', {}).get('value')}°C - {tomorrow_forecast.get('forecastMaxtemp', {}).get('value')}°C")
                print(f"Humidity: {tomorrow_forecast.get('forecastMinrh', {}).get('value')}% - {tomorrow_forecast.get('forecastMaxrh', {}).get('value')}%")
            else:
                print("\nCould not find forecast for tomorrow.")
                
    except Exception as e:
        print(f"Error fetching forecast: {e}")

if __name__ == "__main__":
    get_current_weather()
    get_tomorrow_forecast()
