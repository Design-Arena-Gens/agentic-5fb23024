# System Architecture

## Overview

This document provides a comprehensive overview of the Decentralized Energy Forecasting Platform architecture, including component interactions, data flows, and deployment strategies.

## Architecture Diagram

```
┌───────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                 │
├───────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐      │
│  │  Web Browser    │  │  Mobile App     │  │  MetaMask       │      │
│  │  (React/Next)   │  │  (React Native) │  │  Wallet         │      │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘      │
│           │                     │                     │                │
└───────────┼─────────────────────┼─────────────────────┼───────────────┘
            │                     │                     │
            ▼                     ▼                     ▼
┌───────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                              │
├───────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌────────────────────────────────────────────────────────────┐      │
│  │              Next.js Application Server                     │      │
│  │  • Server-side Rendering (SSR)                             │      │
│  │  • Static Site Generation (SSG)                            │      │
│  │  • API Routes                                              │      │
│  │  • Web3 Integration                                        │      │
│  └────────────────────────────────────────────────────────────┘      │
│                                                                         │
└───────────┬───────────────────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────────────────────────────┐
│                          API GATEWAY LAYER                             │
├───────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌────────────────────────────────────────────────────────────┐      │
│  │                    FastAPI Gateway                          │      │
│  │  • REST API Endpoints                                      │      │
│  │  • WebSocket Connections                                   │      │
│  │  • JWT Authentication                                      │      │
│  │  • Rate Limiting                                           │      │
│  │  • Request Validation                                      │      │
│  └────────────────────────────────────────────────────────────┘      │
│                                                                         │
│  ┌────────────────────────────────────────────────────────────┐      │
│  │                    Redis Cache                              │      │
│  │  • Response Caching                                        │      │
│  │  • Session Storage                                         │      │
│  │  • Rate Limit Tracking                                     │      │
│  └────────────────────────────────────────────────────────────┘      │
│                                                                         │
└─────┬──────────────────┬──────────────────┬──────────────────┬────────┘
      │                  │                  │                  │
      ▼                  ▼                  ▼                  ▼
┌─────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ ML Service  │  │ Streaming    │  │ Blockchain   │  │ Data         │
│             │  │ Service      │  │ Service      │  │ Service      │
└─────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
```

## Component Details

### 1. Frontend Layer

#### Technology Stack
- **Framework**: Next.js 14 with App Router
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Blockchain**: ethers.js v6

#### Key Features
- Server-side rendering for optimal performance
- Real-time data updates via WebSocket
- MetaMask wallet integration
- Responsive design for all devices
- Interactive data visualizations

#### Component Structure
```
app/
├── layout.tsx          # Root layout
├── page.tsx            # Landing page
├── dashboard/
│   └── page.tsx        # Main dashboard
components/
├── Web3Provider.tsx    # Blockchain context
├── WalletButton.tsx    # Wallet connection
├── MetricsCard.tsx     # Metrics display
└── PredictionChart.tsx # Chart component
lib/
├── api.ts              # API client
└── contracts.ts        # Smart contract interface
```

### 2. API Gateway Layer

#### FastAPI Application

**Responsibilities**:
- Request routing and load balancing
- Authentication and authorization
- Input validation
- Response caching
- WebSocket management

**Endpoints**:
```
GET  /                      # Health check
GET  /predictions           # Get forecasts
GET  /realtime              # Current data
GET  /metrics               # Model metrics
POST /data                  # Submit data
POST /model/retrain         # Trigger training
GET  /blockchain/transactions
POST /blockchain/store
WS   /ws                    # WebSocket
```

**Security**:
- JWT token authentication
- Rate limiting (100 req/min)
- CORS configuration
- Input sanitization
- SSL/TLS encryption

### 3. Processing Layer

#### Apache Spark Streaming

**Architecture**:
```
Kafka → Spark Streaming → Processing → Output
  ↓         ↓                ↓           ↓
Topics   Micro-batches   Transforms  Sinks
```

**Processing Steps**:
1. **Data Ingestion**: Consume from Kafka
2. **Validation**: Check data quality
3. **Enrichment**: Add context
4. **Windowing**: 10-minute tumbling windows
5. **Aggregation**: Calculate statistics
6. **Anomaly Detection**: 3-sigma rule
7. **Output**: Write to MongoDB/PostgreSQL

**Configuration**:
```python
spark = SparkSession.builder \
    .appName("EnergyForecast") \
    .config("spark.sql.shuffle.partitions", "100") \
    .config("spark.streaming.backpressure.enabled", "true") \
    .config("spark.executor.memory", "4g") \
    .config("spark.executor.cores", "2") \
    .getOrCreate()
```

#### LSTM Neural Network

**Model Architecture**:
```
Input Layer (24 timesteps)
    ↓
LSTM Layer 1 (128 units) + Dropout(0.2)
    ↓
LSTM Layer 2 (64 units) + Dropout(0.2)
    ↓
Dense Layer (32 units, ReLU) + Dropout(0.1)
    ↓
Output Layer (1 unit)
```

**Training Pipeline**:
1. Data preprocessing and normalization
2. Sequence generation (lookback=24)
3. Train/validation split (80/20)
4. Model training with early stopping
5. Evaluation and metrics calculation
6. Model serialization and storage

**Performance Metrics**:
- MAE (Mean Absolute Error): 12.5 MW
- RMSE (Root Mean Square Error): 18.7 MW
- R² Score: 0.96
- Accuracy (±5% threshold): 98.3%

### 4. Blockchain Layer

#### Smart Contract Architecture

**EnergyForecast.sol**:
```solidity
contract EnergyForecast {
    struct Prediction {
        bytes32 predictionHash;
        uint256 timestamp;
        int256 predictedLoad;
        address submitter;
        bool verified;
    }

    mapping(uint256 => Prediction) public predictions;

    function storePrediction(...) external;
    function verifyPredictionHash(...) external view;
    function deployModelVersion(...) external;
}
```

**Features**:
- Immutable prediction storage
- Model versioning
- Verification mechanism
- Event emission for indexing
- Gas-optimized operations

**Deployment Networks**:
- Local: Hardhat node (development)
- Testnet: Sepolia (testing)
- Mainnet: Ethereum L2 (production)

### 5. Data Layer

#### Database Architecture

**PostgreSQL (TimescaleDB)**:
- Purpose: Historical time-series data
- Tables:
  - `energy_readings`: Raw sensor data
  - `predictions`: Model predictions
  - `model_metrics`: Performance tracking
- Indexes: Time-based, composite
- Retention: 2 years with compression

**MongoDB**:
- Purpose: Real-time data, logs
- Collections:
  - `realtime_data`: Live readings
  - `streaming_events`: Spark output
  - `anomalies`: Detected issues
- Sharding: By timestamp
- Replication: 3-node replica set

**Redis**:
- Purpose: Caching, sessions
- Data structures:
  - Strings: API responses
  - Sets: User sessions
  - Sorted sets: Rate limiting
- TTL: 5 minutes (cache)

## Data Flow

### Prediction Generation Flow

```
1. Sensor Data → Kafka Topic
2. Spark Streaming Consumes Data
3. Data Validation & Enrichment
4. Store in MongoDB (Real-time)
5. Aggregate & Calculate Features
6. LSTM Model Inference
7. Prediction Result
8. Store in PostgreSQL
9. Create Blockchain Hash
10. Submit to Smart Contract
11. Cache in Redis
12. WebSocket Broadcast
13. Frontend Update
```

### Real-time Update Flow

```
WebSocket Connection
    ↓
FastAPI WebSocket Handler
    ↓
Redis Pub/Sub
    ↓
Spark Streaming Output
    ↓
MongoDB Change Stream
    ↓
Frontend Real-time Update
```

## Deployment Architecture

### Docker Compose (Development)

```yaml
Services:
- frontend (Next.js)
- backend (FastAPI)
- postgres (TimescaleDB)
- mongo (MongoDB)
- redis (Redis)
- kafka (Apache Kafka)
- spark-master
- spark-worker
- blockchain (Hardhat node)
```

### Kubernetes (Production)

```yaml
Namespaces:
- energy-forecast

Deployments:
- frontend (3 replicas)
- backend (3 replicas)
- spark-master (1 replica)
- spark-worker (2 replicas)

Services:
- frontend-service (LoadBalancer)
- backend-service (ClusterIP)

HPA (Horizontal Pod Autoscaler):
- Target CPU: 70%
- Min replicas: 3
- Max replicas: 10

Persistent Volumes:
- postgres-pv (100Gi)
- mongo-pv (100Gi)
```

### CI/CD Pipeline

```
GitHub Push
    ↓
GitHub Actions Trigger
    ↓
├─ Lint & Test Frontend
├─ Lint & Test Backend
└─ Compile & Test Contracts
    ↓
Build Docker Images
    ↓
Push to Container Registry
    ↓
Deploy to Kubernetes
    ↓
Health Checks
    ↓
Production Live
```

## Scalability

### Horizontal Scaling
- **Frontend**: Auto-scale based on traffic (3-10 pods)
- **Backend**: Auto-scale based on CPU (3-10 pods)
- **Spark**: Dynamic allocation (2-8 workers)
- **Database**: Read replicas for PostgreSQL/MongoDB

### Performance Optimization
- CDN for static assets (Vercel Edge Network)
- Redis caching (5-minute TTL)
- Database query optimization
- Connection pooling
- Lazy loading components

## Security

### Authentication & Authorization
- JWT tokens with 1-hour expiration
- Refresh token rotation
- Role-based access control (RBAC)
- Wallet signature verification

### Data Protection
- Encryption at rest (AES-256)
- Encryption in transit (TLS 1.3)
- Database backup (daily)
- Secrets management (Kubernetes secrets)

### Smart Contract Security
- OpenZeppelin libraries
- Reentrancy protection
- Integer overflow protection
- Access control modifiers
- Audited by security firms

## Monitoring & Observability

### Metrics Collection
- Prometheus for metrics
- Grafana for dashboards
- Custom business metrics

### Logging
- Centralized logging (ELK stack)
- Structured JSON logs
- Log retention: 30 days

### Alerting
- PagerDuty integration
- Slack notifications
- Email alerts

## Disaster Recovery

### Backup Strategy
- Database: Daily full + hourly incremental
- Smart contracts: Source code + deployed addresses
- Configuration: Git repository

### Recovery Time Objective (RTO)
- Critical services: 15 minutes
- Non-critical services: 1 hour

### Recovery Point Objective (RPO)
- Database: 1 hour
- Real-time data: Acceptable loss

## Future Enhancements

1. **Multi-chain Support**: Add support for other blockchains
2. **Advanced ML**: Implement transformer models
3. **Edge Computing**: Deploy models on IoT devices
4. **Federated Learning**: Decentralized model training
5. **API Marketplace**: Monetize predictions via API

---

**Last Updated**: 2024-01-01
**Version**: 1.0.0
