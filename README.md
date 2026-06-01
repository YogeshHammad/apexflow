#  ApexFlow SaaS

### Enterprise Financial Telemetry & Ledger Orchestration Platform

[![Angular](https://img.shields.io/badge/Angular-18+-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.io/)
[![.NET Core](https://img.shields.io/badge/.NET_Core-8.0+-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![GraphQL](https://img.shields.io/badge/GraphQL-HotChocolate-E10098?style=for-the-badge&logo=graphql&logoColor=white)](https://chillicream.com/docs/hotchocolate/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-Cache-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Google Cloud](https://img.shields.io/badge/Google_Cloud-Platform-4285F4?style=for-the-badge&logo=googlecloud&logoColor=white)](https://cloud.google.com/)
[![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)

*A unified financial data platform that aggregates payments from multiple gateways, provides real-time cash flow monitoring, and automates ledger reconciliation with enterprise-grade security.*

[Features](#-key-features) · [Architecture](#-system-architecture) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [API Docs](#-api-layer) · [Database](#-database-design)

---

##  Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Cloud Infrastructure](#-cloud-infrastructure)
- [Security & Authentication](#-security--authentication)
- [API Layer](#-api-layer)
- [Database Design](#-database-design)
- [Getting Started](#-getting-started)
- [Development](#-development)
- [Future Enhancements](#-future-enhancements)

---

##  Project Overview

**ApexFlow SaaS** is an enterprise-grade financial telemetry platform designed for organizations managing distributed payment infrastructure. It normalizes transaction data from multiple payment gateways (Stripe, PayPal, Square), provides real-time cash flow visibility, ensures automated reconciliation, and maintains audit-compliant ledger records.

The platform ingests payment streams, processes them through a GraphQL API layer, caches frequently-accessed data in Redis, persists structured records to PostgreSQL, and orchestrates asynchronous ledger operations via Google Cloud Tasks—all accessible through a responsive Angular dashboard with real-time analytics.

**Core capabilities:**
- Multi-gateway payment aggregation and normalization
- Real-time cash flow monitoring across payment processors
- Automated dual-entry ledger tracking with reconciliation
- Secure client billing and financial reporting
- Anomaly detection and fraud prevention
- PCI-DSS compliant data handling

---

##  Key Features

- **Multi-Gateway Aggregation** — Normalize transactions from Stripe, PayPal, Square, and custom processors with sub-second latency
- **Real-Time Cash Flow Monitoring** — Live dashboards tracking inflows, pending settlements, and fund availability
- **Automated Ledger Reconciliation** — Maintain canonical transaction records with dual-entry accounting and audit trails
- **GraphQL API** — Modern, strongly-typed API with HotChocolate enabling efficient data fetching and subscriptions
- **Cloud-Native Architecture** — Fully containerized on Google Cloud Run with auto-scaling and managed caching
- **Enterprise Security** — JWT authentication, BCrypt hashing, CORS policies, Google Cloud IAM role-based access control
- **Asynchronous Processing** — Google Cloud Tasks decouples complex reconciliation from synchronous API requests
- **Comprehensive Observability** — Cloud Logging and Monitoring dashboards with structured logging across all services
- **Real-Time Analytics** — Anomaly detection, payment reconciliation metrics, and cash flow forecasting

---

##  System Architecture

```mermaid
graph TB
    Client["👥 Users & Clients<br/>Browser · Mobile · API"]
    
    subgraph "Frontend Layer"
        Angular["Angular 18<br/>Tailwind CSS v4<br/>Signals & RxJS<br/>Vercel Edge Network"]
    end
    
    subgraph "API Gateway"
        CloudArmor["☁️ Cloud Armor<br/>DDoS Protection<br/>Rate Limiting"]
        APIGateway["API Gateway<br/>Authentication<br/>Request Routing"]
    end
    
    subgraph "Backend Layer"
        DotNet[".NET Core 8<br/>HotChocolate GraphQL<br/>Entity Framework Core<br/>Kestrel Server"]
        
        subgraph "Microservices"
            AuthSvc["Auth Service<br/>JWT · BCrypt"]
            TxnSvc["Transaction Service<br/>Gateway Integration"]
            LedgerSvc["Ledger Service<br/>Reconciliation"]
            AnalyticsSvc["Analytics Service<br/>Anomaly Detection"]
        end
    end
    
    subgraph "Data & Cache"
        PostgreSQL["🗄️ PostgreSQL 15<br/>Cloud SQL<br/>Transactions · Ledger<br/>Clients · Audit Logs"]
        Redis["⚡ Redis Cluster<br/>Session Cache<br/>Rate Limiters<br/>Hot Data"]
    end
    
    subgraph "Payment Gateways"
        Stripe["Stripe"]
        PayPal["PayPal"]
        Square["Square"]
    end
    
    subgraph "GCP Services"
        CloudTasks["Cloud Tasks<br/>Async Processing"]
        Logging["Cloud Logging<br/>Monitoring"]
    end
    
    Client -->|HTTPS| Angular
    Angular -->|GraphQL| CloudArmor
    CloudArmor --> APIGateway
    APIGateway --> DotNet
    
    DotNet --> AuthSvc & TxnSvc & LedgerSvc & AnalyticsSvc
    
    TxnSvc -->|Webhooks| Stripe & PayPal & Square
    
    AuthSvc & TxnSvc & LedgerSvc --> PostgreSQL
    AuthSvc & TxnSvc --> Redis
    
    LedgerSvc --> CloudTasks
    DotNet --> Logging
    
    style Client fill:#e1f5ff
    style Angular fill:#fff3e0
    style DotNet fill:#f3e5f5
    style PostgreSQL fill:#e8f5e9
    style Redis fill:#ffebee
    style Stripe fill:#fce4ec
    style PayPal fill:#fce4ec
    style Square fill:#fce4ec
    style CloudArmor fill:#e0f2f1
    style CloudTasks fill:#f1f8e9
    style Logging fill:#ede7f6
```

---

##  Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **Angular** | 18.x | Component framework with server-side rendering capabilities |
| **TypeScript** | 5.x | Strongly-typed language for scalable applications |
| **Tailwind CSS** | 4.x | Utility-first CSS framework for rapid UI development |
| **Angular Signals** | 18.x | Fine-grained reactivity and change detection |
| **RxJS** | 7.x | Reactive extensions for async data streams |
| **Vercel Edge** | Latest | Global CDN and serverless deployment |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **.NET Core** | 8.0+ | Modern, cross-platform runtime |
| **C#** | 12.0+ | Type-safe language with async/await patterns |
| **HotChocolate** | 14.x | GraphQL server for .NET |
| **Entity Framework Core** | 8.x | Object-relational mapper with migrations |
| **Dapper** | 2.x | Lightweight ORM for high-performance queries |

### Data & Caching
| Technology | Purpose |
|---|---|
| **PostgreSQL 15** | Primary relational database hosted on Google Cloud SQL |
| **Redis Cluster** | Distributed in-memory cache for sessions and hot data |
| **StackExchange.Redis** | .NET Redis client library |

### Cloud Infrastructure (GCP)
| Service | Purpose |
|---|---|
| **Cloud Run** | Serverless container hosting with auto-scaling |
| **API Gateway** | Managed API endpoint with authentication and routing |
| **Cloud Armor** | DDoS protection and web application firewall |
| **Secret Manager** | Centralized credential management |
| **Cloud Logging** | Centralized structured logging |
| **Cloud Monitoring** | Metrics and alerting dashboards |
| **Cloud Tasks** | Asynchronous job queue for ledger processing |
| **Artifact Registry** | Private container image registry |

### Security & DevOps
| Technology | Purpose |
|---|---|
| **JWT (RS256)** | Token-based authentication with signature verification |
| **BCrypt** | Industry-standard password hashing with salt |
| **TLS 1.3** | Encrypted data in transit |
| **AES-256** | Encrypted sensitive financial data at rest |
| **Docker** | Container orchestration and deployment |
| **GitHub Actions** | CI/CD automation and testing |
| **Google Cloud Build** | Managed continuous integration service |

---

##  Cloud Infrastructure

### Google Cloud Run

**Purpose:** Serverless hosting for the .NET Core API backend with automatic scaling based on traffic.

**Configuration:**
- Container images stored in Google Artifact Registry
- Auto-scaling from 0 to 100+ instances based on request load
- 2 vCPU and 2 GB memory per instance (configurable)
- Health checks on `/health` endpoint (liveness and readiness)
- Private VPC connectivity for secure service-to-service communication

**Deployment Strategy:**
- Production: `us-central1` region with `us-east1` failover
- Staging: Separate Cloud Run service for pre-release testing
- Development: Local Docker Compose for local development

### Cloud SQL & PostgreSQL 15

**Purpose:** Managed, highly-available PostgreSQL database for financial transactions and audit logs.

**Design:**
- Primary instance in `us-central1` with automatic failover replica in `us-east1`
- Automated daily backups with 30-day retention
- Read replicas for analytics and reporting queries
- Private IP only; no public internet exposure
- Server-side encryption with Google-managed keys
- Connection pooling through PgBouncer

### Redis Cache Cluster

**Purpose:** Distributed cache for session tokens, rate limiting counters, and hot financial data.

**Configuration:**
- 3-node cluster with automatic failover
- 64 GB total memory with `allkeys-lru` eviction
- AOF persistence enabled for durability
- TLS encryption for all connections
- Private VPC network access only

**Cache Layers:**
- `session:{token}` — User sessions (7 day TTL)
- `client:{id}:balance` — Client account balance (5 minute TTL)
- `ratelimit:{user}:{endpoint}` — Request counters (1 minute TTL)
- `transaction:{id}` — Recent transaction details (1 hour TTL)

### Google Cloud Secret Manager

**Managed Secrets:**
- Database connection passwords
- JWT signing secrets (rotated quarterly)
- Payment gateway API keys (Stripe, PayPal, Square)
- SendGrid email service credentials
- Redis cluster authentication passwords

All secrets are accessed via Workload Identity (no hardcoded credentials in code or environment variables).

### Google Cloud Logging & Monitoring

**Observability Stack:**
- Structured JSON logging from all services with 30-day retention
- Custom metrics for API latency, error rates, and GraphQL resolver performance
- Cloud Monitoring dashboards for Financial Operations, API Health, and Infrastructure
- Alert rules for error rates, latency spikes, and resource utilization

**Key Metrics:**
- API P99 latency (SLO: < 500ms)
- Error rate tracking (4xx vs 5xx)
- GraphQL resolver execution time by operation
- Database connection pool utilization
- Redis cache hit/miss ratio
- Payment gateway API latency

---

##  Security & Authentication

### Authentication Flow

```
Client Request
  ↓
API Gateway (Cloud Armor validation)
  ↓
Extract JWT from Authorization header
  ↓
Validate signature (RS256 public key)
  ↓
Check token expiry and revocation list (Redis)
  ↓
Load user permissions and inject context
  ↓
Enforce field-level authorization in GraphQL
  ↓
Process authenticated request
```

### Data Protection

- **In Transit:** TLS 1.3 for all API traffic
- **At Rest:** AES-256-GCM encryption for sensitive financial fields before database storage
- **Cache:** Redis password authentication and TLS encryption
- **Secrets:** Google Cloud Secret Manager with automatic rotation

### Authorization & Roles

- `Admin` — Full system access, user management, gateway configuration
- `AccountManager` — Manage assigned clients, process settlements
- `Analyst` — Read-only access to analytics and reports
- `Finance` — Ledger operations and reconciliation
- `Webhook` — Inbound payment gateway events (restricted service account)

Row-level security enforced at the database level ensures users can only access data for their assigned clients.

---

##  API Layer

The GraphQL API provides strongly-typed access to financial data with the following core operations:

### Authentication

```graphql
mutation Login($email: String!, $password: String!) {
  login(email: $email, password: $password) {
    accessToken
    refreshToken
    user { id, email, role }
  }
}

mutation RefreshToken($token: String!) {
  refreshToken(token: $token) {
    accessToken
  }
}

mutation Logout {
  logout {
    success
  }
}
```

### Transactions

```graphql
query GetTransactions(
  $clientId: ID!
  $status: TransactionStatus
  $limit: Int
  $offset: Int
) {
  transactions(
    clientId: $clientId
    status: $status
    limit: $limit
    offset: $offset
  ) {
    edges { node { id, amount, status, createdAt } }
    pageInfo { hasNextPage, endCursor }
  }
}

query GetTransaction($id: ID!) {
  transaction(id: $id) {
    id, amount, currency, status
    gatewayProvider, gatewayTransactionId
    client { id, name }
    ledgerEntries { id, type, amount }
    reconciliationStatus
  }
}

mutation ReconcileTransaction($transactionId: ID!, $metadata: JSON) {
  reconcileTransaction(
    transactionId: $transactionId
    metadata: $metadata
  ) {
    success
    discrepancies { amount, reason }
    ledgerEntries { id, postingDate }
  }
}
```

### Clients & Billing

```graphql
query GetClients($limit: Int, $offset: Int) {
  clients(limit: $limit, offset: $offset) {
    edges { node { id, name, email, balance } }
    pageInfo { hasNextPage }
  }
}

query GetClientBalance($clientId: ID!) {
  client(id: $clientId) {
    id, name
    balance, currency
    pendingSettlements
    lastReconciliation
  }
}

mutation CreateClient($input: CreateClientInput!) {
  createClient(input: $input) {
    id, name, email
    status, createdAt
  }
}

mutation GenerateInvoice($clientId: ID!, $period: DateRangeInput!) {
  generateInvoice(clientId: $clientId, period: $period) {
    invoiceId, pdfUrl, total
    dueDate, status
  }
}
```

### Analytics & Reporting

```graphql
query GetCashFlowSummary($clientId: ID!, $period: Period!) {
  cashFlowSummary(clientId: $clientId, period: $period) {
    inflow, outflow, net
    pending, settled
    currency
  }
}

query GetAnomalies($severity: String, $limit: Int) {
  anomalies(severity: $severity, limit: $limit) {
    id, type, score, description
    transaction { id, amount, client { name } }
    detectedAt, status
  }
}

query GetReconciliationReport($period: DateRangeInput!) {
  reconciliationReport(period: $period) {
    totalExpected, totalActual
    discrepancies { amount, description }
    status, generatedAt
  }
}
```

### System Health

```graphql
query Health {
  health {
    status
    uptime
    database { connected, latency }
    cache { connected, memoryUsage }
  }
}
```

---

## 🗄 Database Design

PostgreSQL 15 is the system of record for all financial and operational data. Entity Framework Core manages migrations and schema versioning.

### Core Tables

```sql
-- Users and authentication
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) NOT NULL,
  company_id UUID NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP
);

-- Clients and accounts
CREATE TABLE clients (
  id UUID PRIMARY KEY,
  company_id UUID NOT NULL,
  legal_name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  tax_id VARCHAR(50),
  account_status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Financial transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES clients(id),
  gateway_provider VARCHAR(50) NOT NULL,
  gateway_transaction_id VARCHAR(255),
  type VARCHAR(50) NOT NULL,
  amount DECIMAL(19, 4) NOT NULL CHECK (amount > 0),
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(50) DEFAULT 'pending',
  description TEXT,
  gateway_timestamp TIMESTAMP,
  reconciliation_status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP,
  UNIQUE(gateway_provider, gateway_transaction_id)
);

-- Ledger entries (immutable, audit-compliant)
CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES clients(id),
  transaction_id UUID REFERENCES transactions(id),
  account_type VARCHAR(50) NOT NULL,
  debit_amount DECIMAL(19, 4),
  credit_amount DECIMAL(19, 4),
  currency VARCHAR(3) DEFAULT 'USD',
  posting_date DATE NOT NULL,
  effective_date DATE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Payment gateway accounts
CREATE TABLE payment_gateway_accounts (
  id UUID PRIMARY KEY,
  company_id UUID NOT NULL,
  provider VARCHAR(50) NOT NULL,
  account_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active',
  webhook_url VARCHAR(255),
  webhook_secret_hash VARCHAR(255),
  last_sync_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Anomalies and alerts
CREATE TABLE transaction_anomalies (
  id UUID PRIMARY KEY,
  transaction_id UUID NOT NULL REFERENCES transactions(id),
  anomaly_type VARCHAR(100),
  severity VARCHAR(50),
  anomaly_score DECIMAL(5, 2),
  description TEXT,
  detected_at TIMESTAMP DEFAULT NOW(),
  reviewed_at TIMESTAMP,
  resolution VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Audit logs (immutable)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  action_type VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id UUID,
  changes JSONB,
  ip_address INET,
  timestamp TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Performance indexes
CREATE INDEX idx_transactions_client_id ON transactions(client_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_ledger_entries_client_id ON ledger_entries(client_id);
CREATE INDEX idx_ledger_entries_posting_date ON ledger_entries(posting_date);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_anomalies_severity ON transaction_anomalies(severity);

-- Ledger immutability constraint
CREATE TRIGGER ledger_immutable BEFORE UPDATE ON ledger_entries
  FOR EACH ROW RAISE EXCEPTION 'Ledger entries cannot be modified';
```

### Design Decisions

- **Immutable Ledger:** Triggers prevent modifications to ledger entries; corrections made via reversals
- **Transaction Integrity:** Unique constraints on gateway transaction IDs prevent duplicate processing
- **Audit Compliance:** Separate audit_logs table for all user actions
- **Indexing Strategy:** Composite indexes on frequently filtered columns (client, status, date)
- **Data Types:** DECIMAL(19,4) for financial amounts to prevent floating-point errors

---

##  Getting Started

### Prerequisites

- Node.js 18+ and npm
- .NET 8 SDK
- PostgreSQL 15 (local or managed)
- Redis (local or managed cluster)
- Docker & Docker Compose
- Google Cloud CLI configured
- GitHub SSH key

### 1. Clone Repository

```bash
git clone https://github.com/YogeshHammad/apexflow.git
cd apexflow
```

### 2. Environment Setup

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:5000/graphql
VITE_API_TIMEOUT=30000
VITE_ENV=development
```

**Backend (.env):**
```env
ConnectionStrings__DefaultConnection=Server=localhost;Port=5432;Database=apexflow;User Id=postgres;Password=password;
Redis__ConnectionString=localhost:6379,allowAdmin=true
Jwt__SecretKey=your-secret-key-minimum-32-characters-long
Jwt__ExpirationMinutes=15
GoogleCloud__ProjectId=your-gcp-project
```

### 3. Start Services

**Docker Compose (Recommended):**
```bash
docker compose up --build
# Frontend: http://localhost:3000
# Backend: http://localhost:5000/graphql
```

**Manual Setup:**
```bash
# Frontend
cd frontend && npm install && npm run dev

# Backend (new terminal)
cd backend && dotnet restore && dotnet ef database update && dotnet run

# Frontend: http://localhost:5173
# Backend: http://localhost:5000/graphql
```

### 4. Database Initialization

```bash
cd backend
dotnet ef database update --context FinancialContext
dotnet run -- --seed
```

---

##  Development

### Frontend Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Production build |
| `npm run lint` | ESLint check |
| `npm run test` | Unit tests |

### Backend Scripts

| Command | Description |
|---|---|
| `dotnet run` | Start Kestrel server |
| `dotnet ef migrations add "Name"` | Create migration |
| `dotnet ef database update` | Apply migrations |
| `dotnet test` | Run xUnit tests |
| `dotnet build -c Release` | Production build |

### Project Structure

```
apexflow/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/              # Dashboard, transactions, clients, gateways
│   │   │   ├── components/         # Reusable UI components
│   │   │   ├── services/           # GraphQL client, auth, data services
│   │   │   ├── guards/             # Route guards
│   │   │   ├── interceptors/       # HTTP interceptors
│   │   │   └── models/             # TypeScript interfaces
│   │   └── assets/
│   └── vite.config.ts
│
├── backend/
│   ├── ApexFlow.API/
│   │   ├── Program.cs              # Startup configuration
│   │   ├── GraphQL/                # Query, Mutation, Types
│   │   ├── Services/               # Business logic
│   │   ├── Repositories/           # Data access layer
│   │   ├── Models/                 # Entity Framework entities
│   │   ├── Data/                   # DbContext and migrations
│   │   └── Middleware/
│   ├── ApexFlow.Tests/             # xUnit tests
│   └── ApexFlow.sln
│
├── infrastructure/
│   ├── terraform/                  # GCP resource definitions
│   └── docker/
│
├── .github/workflows/
│   ├── ci.yml                      # Test and lint on PR
│   └── deploy.yml                  # Deploy on merge
│
└── docker-compose.yml
```

### CI/CD Pipeline

**On Pull Request:**
- Lint (ESLint + StyleCop)
- Unit & integration tests
- Build validation

**On Merge to Main:**
- Build Docker images → Google Artifact Registry
- Run database migrations
- Deploy to Cloud Run
- Smoke tests

---

##  Future Enhancements

| Enhancement | Priority |
|---|---|
| **Multi-Tenancy with Row-Level Security** | High |
| **AI Fraud Detection** | High |
| **GraphQL Subscriptions (WebSocket)** | High |
| **Automated Payment Orchestration** | Medium |
| **Custom Reporting Engine** | Medium |
| **Revenue Recognition (ASC 606)** | High |
| **Mobile App (React Native)** | Medium |

---

## Troubleshooting

**Node.js errors:** Clear cache with `rm -rf node_modules package-lock.json && npm install`

**Database migration issues:** Run `dotnet ef migrations list` to inspect pending migrations. Verify PostgreSQL connection string.

**Redis connection errors:** Check Redis is running on port 6379. Verify `Redis__ConnectionString` in appsettings.json.

**GraphQL query errors:** Inspect GraphQL Playground at `http://localhost:5000/graphql` for resolver errors.

**JWT token failures:** Ensure `Jwt__SecretKey` is consistent. Check token expiration with JWT decoder.

**Payment gateway webhooks:** Verify webhook secret hash matches provider configuration.

---

**GitHub:** https://github.com/YogeshHammad/apexflow  
**Live:** https://apexflow-beige.vercel.app/
