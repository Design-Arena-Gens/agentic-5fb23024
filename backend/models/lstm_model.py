import numpy as np
import pandas as pd
from tensorflow import keras
from tensorflow.keras import layers
from sklearn.preprocessing import MinMaxScaler
from typing import Tuple, List
import joblib
import os

class EnergyLSTMModel:
    """
    LSTM Neural Network for Energy Demand Forecasting

    Architecture:
    - Input: Time series of energy consumption (lookback window)
    - LSTM Layer 1: 128 units with dropout
    - LSTM Layer 2: 64 units with dropout
    - Dense Layer 1: 32 units with ReLU
    - Output Layer: 1 unit (predicted load)
    """

    def __init__(self, lookback: int = 24, features: int = 1):
        self.lookback = lookback
        self.features = features
        self.model = None
        self.scaler = MinMaxScaler(feature_range=(0, 1))

    def build_model(self) -> keras.Model:
        """Build LSTM model architecture"""
        model = keras.Sequential([
            layers.LSTM(128, return_sequences=True, input_shape=(self.lookback, self.features)),
            layers.Dropout(0.2),
            layers.LSTM(64, return_sequences=False),
            layers.Dropout(0.2),
            layers.Dense(32, activation='relu'),
            layers.Dropout(0.1),
            layers.Dense(1)
        ])

        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss='mse',
            metrics=['mae', 'mse']
        )

        self.model = model
        return model

    def prepare_data(self, data: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare time series data for LSTM training"""
        # Normalize data
        scaled_data = self.scaler.fit_transform(data.reshape(-1, 1))

        X, y = [], []
        for i in range(self.lookback, len(scaled_data)):
            X.append(scaled_data[i-self.lookback:i, 0])
            y.append(scaled_data[i, 0])

        X, y = np.array(X), np.array(y)
        X = np.reshape(X, (X.shape[0], X.shape[1], 1))

        return X, y

    def train(self, data: np.ndarray, epochs: int = 50, batch_size: int = 32,
              validation_split: float = 0.2) -> keras.callbacks.History:
        """Train the LSTM model"""
        if self.model is None:
            self.build_model()

        X, y = self.prepare_data(data)

        # Callbacks
        early_stopping = keras.callbacks.EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True
        )

        reduce_lr = keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=0.00001
        )

        history = self.model.fit(
            X, y,
            epochs=epochs,
            batch_size=batch_size,
            validation_split=validation_split,
            callbacks=[early_stopping, reduce_lr],
            verbose=1
        )

        return history

    def predict(self, input_sequence: np.ndarray) -> float:
        """Make a single prediction"""
        if self.model is None:
            raise ValueError("Model not trained or loaded")

        # Ensure input is properly shaped
        if len(input_sequence.shape) == 1:
            input_sequence = input_sequence.reshape(-1, 1)

        scaled_input = self.scaler.transform(input_sequence)
        scaled_input = scaled_input.reshape(1, self.lookback, 1)

        prediction = self.model.predict(scaled_input, verbose=0)
        prediction = self.scaler.inverse_transform(prediction)

        return float(prediction[0][0])

    def predict_sequence(self, input_sequence: np.ndarray, steps: int = 24) -> List[float]:
        """Predict multiple steps ahead"""
        predictions = []
        current_sequence = input_sequence.copy()

        for _ in range(steps):
            pred = self.predict(current_sequence[-self.lookback:])
            predictions.append(pred)

            # Update sequence with prediction
            current_sequence = np.append(current_sequence, pred)

        return predictions

    def evaluate(self, data: np.ndarray) -> dict:
        """Evaluate model performance"""
        X, y = self.prepare_data(data)

        # Get predictions
        predictions = self.model.predict(X, verbose=0)

        # Inverse transform
        y_actual = self.scaler.inverse_transform(y.reshape(-1, 1))
        y_pred = self.scaler.inverse_transform(predictions)

        # Calculate metrics
        mae = np.mean(np.abs(y_actual - y_pred))
        mse = np.mean((y_actual - y_pred) ** 2)
        rmse = np.sqrt(mse)

        # R² score
        ss_res = np.sum((y_actual - y_pred) ** 2)
        ss_tot = np.sum((y_actual - np.mean(y_actual)) ** 2)
        r2 = 1 - (ss_res / ss_tot)

        # Accuracy (within 5% threshold)
        accuracy = np.mean(np.abs((y_actual - y_pred) / y_actual) < 0.05) * 100

        return {
            'mae': float(mae),
            'mse': float(mse),
            'rmse': float(rmse),
            'r2_score': float(r2),
            'accuracy': float(accuracy)
        }

    def save(self, model_path: str = 'lstm_energy_model.h5',
             scaler_path: str = 'scaler.pkl'):
        """Save model and scaler"""
        if self.model is None:
            raise ValueError("No model to save")

        self.model.save(model_path)
        joblib.dump(self.scaler, scaler_path)

    def load(self, model_path: str = 'lstm_energy_model.h5',
             scaler_path: str = 'scaler.pkl'):
        """Load model and scaler"""
        self.model = keras.models.load_model(model_path)
        self.scaler = joblib.load(scaler_path)


def generate_synthetic_data(days: int = 365) -> np.ndarray:
    """Generate synthetic energy consumption data for testing"""
    hours = days * 24
    time = np.arange(hours)

    # Base load pattern
    daily_pattern = 450 + 100 * np.sin(2 * np.pi * time / 24)

    # Weekly pattern
    weekly_pattern = 50 * np.sin(2 * np.pi * time / (24 * 7))

    # Random noise
    noise = np.random.normal(0, 20, hours)

    # Combine patterns
    data = daily_pattern + weekly_pattern + noise

    return data


if __name__ == "__main__":
    # Example usage
    print("Generating synthetic data...")
    data = generate_synthetic_data(days=365)

    print("Building and training LSTM model...")
    model = EnergyLSTMModel(lookback=24)
    model.build_model()

    history = model.train(data, epochs=30, batch_size=32)

    print("\nEvaluating model...")
    metrics = model.evaluate(data[-1000:])
    print(f"Model Metrics: {metrics}")

    print("\nMaking predictions...")
    test_sequence = data[-24:]
    predictions = model.predict_sequence(test_sequence, steps=24)
    print(f"Next 24 hour predictions: {predictions[:5]}...")

    print("\nSaving model...")
    model.save()
    print("Done!")
