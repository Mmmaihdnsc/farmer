import requests

API_KEY = "d49769af304c6a20f24dec3b6c733e33"


def get_lat_long(place):
    url = "http://api.openweathermap.org/geo/1.0/direct"
    params = {
        "q": place,
        "limit": 1,
        "appid": API_KEY
    }

    response = requests.get(url, params=params)
    data = response.json()

    if not data:
        return None, None

    lat = data[0]["lat"]
    lon = data[0]["lon"]
    return lat, lon
    
    

'''place = input("Enter location: ")
lat, lon = get_lat_long(place)

print("Lat:", lat)
print("Lon:", lon)'''
