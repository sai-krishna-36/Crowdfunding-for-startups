# Crowdfunding using Blockchain for Startups and Investors

A secure crowdfunding platform powered by **Blockchain** technology and **Artificial Intelligence** predictions. This platform connects startups seeking funding with investors, ensuring transparent and secure transactions.

## 🚀 Features

### Core Features
- **User Authentication**: Register and login as either a Startup or Investor
- **Campaign Management**: Create, browse, and manage crowdfunding campaigns
- **Investment System**: Secure investment process with real-time tracking
- **Blockchain Transactions**: Every investment is recorded on an immutable blockchain
- **AI Predictions**: Machine learning models predict campaign success probability
- **Recommendation System**: Personalized campaign recommendations for investors

### Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Python Flask |
| Database | MongoDB |
| Machine Learning | Scikit-learn (SVM, Random Forest, Neural Network) |
| Blockchain | Custom Python Implementation |

## 📁 Project Structure

```
crowdfunding-blockchain/
├── backend/
│   ├── app.py              # Flask backend server
│   ├── train_model.py      # ML model training script
│   ├── merge_dataset.py    # Dataset merger script
│   ├── blockchain.py       # Blockchain implementation
│   ├── model.pkl           # Trained ML model (generated)
│   └── requirements.txt    # Python dependencies
├── dataset/
│   ├── ks-projects-201612.csv
│   ├── ks-projects-201801.csv
│   └── kickstarter_merged.csv (generated)
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Page components
│   │   ├── api.js          # API service
│   │   ├── App.jsx         # Main app
│   │   └── main.jsx        # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB (optional - runs with in-memory storage for demo)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment:**
   
   Windows:
   ```bash
   venv\Scripts\activate
   ```
   
   Linux/Mac:
   ```bash
   source venv/bin/activate
   ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Merge dataset:**
   ```bash
   python merge_dataset.py
   ```

6. **Train ML models:**
   ```bash
   python train_model.py
   ```

7. **Run Flask server:**
   ```bash
   python app.py
   ```

   Backend runs at: `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

   Frontend runs at: `http://localhost:3000`

## 📊 Machine Learning Models

The platform uses three ML models trained on Kickstarter data:

| Model | Description |
|-------|-------------|
| **SVM (Support Vector Machine)** | Binary classification using RBF kernel |
| **Random Forest** | Ensemble of 100 decision trees |
| **Neural Network (MLP)** | Multi-layer perceptron with hidden layers (100, 50) |

### Features Used
- `goal`: Funding goal amount
- `main_category`: Campaign category
- `country`: Country of origin
- `campaign_duration`: Duration in days (deadline - launched)

### Target Variable
- `state`: 1 (successful) or 0 (failed)

## 🔗 Blockchain Implementation

The blockchain module records all investment transactions with:

| Field | Description |
|-------|-------------|
| `index` | Block number in the chain |
| `timestamp` | Time of transaction |
| `campaign_id` | Funded campaign ID |
| `investor_id` | Investor making the investment |
| `amount` | Investment amount |
| `previous_hash` | Hash of previous block |
| `hash` | SHA-256 hash of current block |

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | User login |

### Campaigns
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/campaigns` | Get all campaigns |
| POST | `/create-campaign` | Create new campaign |
| GET | `/campaign/<id>` | Get campaign details |

### Investments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/invest` | Make an investment |
| GET | `/transactions` | Get blockchain transactions |

### AI Prediction
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/predict` | Get campaign success prediction |

### Recommendations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recommendations/<user_id>` | Get personalized recommendations |

## 🎯 Application Flow

1. **Startup registers** and logs in
2. **Startup creates a campaign** with funding goal, deadline, and category
3. **AI model predicts** campaign success probability before publishing
4. **Investors browse campaigns** and view predictions
5. **Investors invest** in campaigns they believe in
6. **Each investment** is recorded as a blockchain transaction
7. **Recommendation system** suggests campaigns to investors based on their history

## 📝 API Request/Response Examples

### Prediction Request
```json
POST /predict
{
  "goal": 10000,
  "category": "Technology",
  "country": "US",
  "duration": 30
}
```

### Prediction Response
```json
{
  "success_probability": 0.84,
  "prediction": "Likely Successful",
  "confidence": "High"
}
```

### Investment Response
```json
{
  "message": "Investment successful",
  "transaction_hash": "a1b2c3d4...",
  "block_index": 5
}
```

## 🏗️ Development

### Running Tests
```bash
# Backend tests
cd backend
python -m pytest

# Frontend tests
cd frontend
npm test
```

### Building for Production
```bash
# Frontend build
cd frontend
npm run build
```

## 📄 License

This project is created as a Final Year Engineering Project for educational purposes.

## 👥 Contributors

- HackNcrafts

---

**Note**: Make sure MongoDB is running if you want persistent data storage. The application will work with in-memory storage for demo purposes if MongoDB is not available. 
