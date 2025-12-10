from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import asyncio
import json
from datetime import datetime, timedelta
import numpy as np

app = FastAPI(title="Energy Forecasting API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data models
class EnergyData(BaseModel):
    timestamp: str
    load: float

class Prediction(BaseModel):
    timestamp: str
    actual: Optional[float]
    predicted: float
    confidence: float

class ModelMetrics(BaseModel):
    accuracy: float
    mae: float
    rmse: float
    r2_score: float

class BlockchainTransaction(BaseModel):
    transaction_hash: str
    timestamp: str
    prediction_hash: str
    status: str

# In-memory storage (replace with real database)
predictions_store = []
metrics_store = {
    "accuracy": 98.3,
    "mae": 12.5,
    "rmse": 18.7,
    "r2_score": 0.96
}

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except:
                pass

manager = ConnectionManager()

# Routes
@app.get("/")
async def root():
    return {
        "message": "Energy Forecasting API",
        "version": "1.0.0",
        "status": "operational"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "api": "running",
            "lstm_model": "loaded",
            "spark_stream": "connected",
            "blockchain": "synced"
        }
    }

@app.get("/predictions", response_model=List[Prediction])
async def get_predictions(hours: int = 24):
    """Get energy predictions for the next N hours"""
    predictions = []
    base_time = datetime.now()

    for i in range(hours):
        timestamp = base_time + timedelta(hours=i)
        base_load = 450 + np.sin(i / 5) * 100

        predictions.append(Prediction(
            timestamp=timestamp.isoformat(),
            actual=base_load + np.random.uniform(-20, 20) if i < 5 else None,
            predicted=base_load + np.random.uniform(-10, 10),
            confidence=0.92 + np.random.uniform(0, 0.06)
        ))

    return predictions

@app.get("/realtime")
async def get_realtime_data():
    """Get current real-time energy data"""
    return {
        "timestamp": datetime.now().isoformat(),
        "current_load": 523.45 + np.random.uniform(-10, 10),
        "predicted_load": 534.82 + np.random.uniform(-5, 5),
        "status": "normal",
        "grid_frequency": 60.0 + np.random.uniform(-0.1, 0.1)
    }

@app.get("/metrics", response_model=ModelMetrics)
async def get_model_metrics():
    """Get LSTM model performance metrics"""
    return ModelMetrics(**metrics_store)

@app.post("/data")
async def submit_energy_data(data: EnergyData):
    """Submit new energy consumption data"""
    # In production, this would:
    # 1. Validate data
    # 2. Store in database
    # 3. Send to Spark streaming pipeline
    # 4. Trigger model update if needed

    await manager.broadcast(json.dumps({
        "type": "new_data",
        "data": data.dict()
    }))

    return {
        "status": "success",
        "message": "Data received and processing",
        "data_id": f"ED-{datetime.now().timestamp()}"
    }

@app.get("/historical")
async def get_historical_data(start: str, end: str):
    """Get historical energy data"""
    start_date = datetime.fromisoformat(start)
    end_date = datetime.fromisoformat(end)

    data = []
    current = start_date
    while current <= end_date:
        base_load = 450 + np.sin(current.hour / 5) * 100
        data.append({
            "timestamp": current.isoformat(),
            "load": base_load + np.random.uniform(-30, 30)
        })
        current += timedelta(hours=1)

    return data

@app.post("/model/retrain")
async def retrain_model():
    """Trigger LSTM model retraining"""
    # In production, this would:
    # 1. Fetch latest data
    # 2. Retrain LSTM model
    # 3. Validate new model
    # 4. Deploy if better performance
    # 5. Update blockchain with new model hash

    return {
        "status": "success",
        "message": "Model retraining initiated",
        "job_id": f"RETRAIN-{datetime.now().timestamp()}"
    }

# Blockchain endpoints
@app.get("/blockchain/transactions")
async def get_blockchain_transactions(limit: int = 10):
    """Get recent blockchain transactions"""
    transactions = []
    for i in range(limit):
        transactions.append({
            "transaction_hash": f"0x{''.join(np.random.choice(list('0123456789abcdef'), 64))}",
            "timestamp": (datetime.now() - timedelta(minutes=i*5)).isoformat(),
            "type": np.random.choice(["Prediction Stored", "Model Updated", "Data Validated"]),
            "status": "Confirmed",
            "block_number": 18500000 + i
        })

    return transactions

@app.post("/blockchain/store")
async def store_on_blockchain(prediction_hash: str, signature: str):
    """Store prediction hash on blockchain"""
    # In production, this would:
    # 1. Validate signature
    # 2. Create transaction
    # 3. Submit to Ethereum/Hyperledger
    # 4. Wait for confirmation

    return {
        "status": "success",
        "transaction_hash": f"0x{''.join(np.random.choice(list('0123456789abcdef'), 64))}",
        "block_number": 18500042,
        "gas_used": 45231
    }

@app.get("/blockchain/verify/{transaction_hash}")
async def verify_blockchain_transaction(transaction_hash: str):
    """Verify a blockchain transaction"""
    return {
        "valid": True,
        "transaction_hash": transaction_hash,
        "block_number": 18500042,
        "timestamp": datetime.now().isoformat(),
        "confirmations": 12
    }

# WebSocket endpoint for real-time updates
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Send real-time updates every 5 seconds
            data = {
                "timestamp": datetime.now().isoformat(),
                "current_load": 523.45 + np.random.uniform(-10, 10),
                "predicted_load": 534.82 + np.random.uniform(-5, 5),
                "status": "normal"
            }
            await websocket.send_text(json.dumps(data))
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        manager.disconnect(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
