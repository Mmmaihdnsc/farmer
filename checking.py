import joblib
import pandas as pd



# Load the trained model
model = joblib.load("model.pkl")

# Define feature names
feature_names = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
from geoloc import get_lat_long
import get_weaather
    
# Get weather data for a specific location
x=input("Enter location: ")
lat, lon = get_lat_long(x)
print("Lat:", lat)
print("Lon:", lon)
tempu, humi, rain = get_weaather.get_weather(lat, lon)
print("Temperature:", tempu)
print("Humidity:", humi)
print("Rainfall:", rain)



# Sample input
input_data = pd.DataFrame(
    [[ 90, 42, 43, 25.5, 80, 6.5, 220]],
    columns=feature_names
)

# Make prediction
prediction = model.predict(input_data)
print("Predicted Crop:", prediction[0])

# Get top 3 recommendations
probabilities = model.predict_proba(input_data)[0]
top_indices = probabilities.argsort()[-3:][::-1]

print("\nTop 3 Crop Recommendations:")
for i in top_indices:
    print(f"{model.classes_[i]}: {probabilities[i]*100:.2f}%")