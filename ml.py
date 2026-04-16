import pandas as pd


# Get weather data for a specific location


# Load dataset
data = pd.read_csv("Crop_recommendation.csv")

# Display information
print("Dataset Loaded Successfully!\n")
print("Shape:", data.shape)
print("\nColumns:", data.columns.tolist())
print("\nFirst 5 Rows:")
print(data.head())


import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# Load dataset
data = pd.read_csv("Crop_recommendation.csv")

# Split features and target
X = data.drop("label", axis=1)
y = data["label"]

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate model
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print(f"Model Accuracy: {accuracy * 100:.2f}%")

# Save the model
joblib.dump(model, "model.pkl")
print("Model saved as model.pkl")