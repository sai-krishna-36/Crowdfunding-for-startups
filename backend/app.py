"""
app.py
======
Flask backend server for the Crowdfunding Blockchain Platform.

This module provides REST API endpoints for:
    - User authentication (register, login)
    - Campaign management (create, list, get)
    - Investment system
    - ML prediction API
    - Blockchain transaction recording
    - Recommendation system

API Base URL: http://localhost:5000

Usage:
    python app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
from datetime import datetime
import hashlib
import joblib
import pandas as pd
import numpy as np
import os
from blockchain import Blockchain, get_blockchain

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# MongoDB Configuration
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb+srv://sainebarthi036:Sai99088@cluster0.w1qqsm7.mongodb.net/?appName=Cluster0')
DB_NAME = 'crowdfunding_db'

# Initialize MongoDB connection
try:
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    
    # Collections
    users_collection = db['users']
    campaigns_collection = db['campaigns']
    investments_collection = db['investments']
    transactions_collection = db['transactions']
    
    print(f"Connected to MongoDB: {MONGO_URI}")
except Exception as e:
    print(f"MongoDB connection error: {e}")
    print("Running with in-memory data (for demo purposes)")
    db = None

# Load ML model
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')
ml_model = None

try:
    if os.path.exists(MODEL_PATH):
        ml_model = joblib.load(MODEL_PATH)
        print(f"ML model loaded successfully from {MODEL_PATH}")
    else:
        print(f"Warning: ML model not found at {MODEL_PATH}")
        print("Run train_model.py first to create the model")
except Exception as e:
    print(f"Error loading ML model: {e}")

# Initialize blockchain
blockchain = get_blockchain()

# In-memory storage (fallback if MongoDB is not available)
memory_store = {
    'users': [],
    'campaigns': [],
    'investments': []
}


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def hash_password(password):
    """Hash a password using SHA-256."""
    return hashlib.sha256(password.encode()).hexdigest()


def get_user_by_email(email):
    """Get a user by email address."""
    if db is not None:
        return users_collection.find_one({'email': email})
    else:
        for user in memory_store['users']:
            if user['email'] == email:
                return user
        return None


def get_user_by_id(user_id):
    """Get a user by ID."""
    if db is not None:
        try:
            return users_collection.find_one({'_id': ObjectId(user_id)})
        except:
            return None
    else:
        for user in memory_store['users']:
            if user['_id'] == user_id:
                return user
        return None


def serialize_doc(doc):
    """Convert MongoDB document to JSON-serializable dict."""
    if doc is None:
        return None
    doc = dict(doc)
    if '_id' in doc:
        doc['_id'] = str(doc['_id'])
    if 'creator_id' in doc:
        doc['creator_id'] = str(doc['creator_id'])
    return doc


# ============================================================
# AUTHENTICATION ROUTES
# ============================================================

@app.route('/register', methods=['POST'])
def register():
    """
    Register a new user.
    
    Request body:
        {
            "name": "John Doe",
            "email": "john@example.com",
            "password": "securepassword",
            "role": "startup" or "investor"
        }
    
    Returns:
        Success: {"message": "User registered successfully", "user_id": "..."}
        Error: {"error": "Error message"}
    """
    try:
        data = request.json
        
        # Validate required fields
        required_fields = ['name', 'email', 'password', 'role']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Check if user already exists
        if get_user_by_email(data['email']):
            return jsonify({'error': 'Email already registered'}), 400
        
        # Validate role
        if data['role'] not in ['startup', 'investor']:
            return jsonify({'error': 'Role must be "startup" or "investor"'}), 400
        
        # Create user document
        user = {
            'name': data['name'],
            'email': data['email'],
            'password': hash_password(data['password']),
            'role': data['role'],
            'created_at': datetime.utcnow().isoformat(),
            'investment_history': [],
            'preferences': {
                'categories': []
            }
        }
        
        # Save to database
        if db is not None:
            result = users_collection.insert_one(user)
            user_id = str(result.inserted_id)
        else:
            user_id = f"user_{len(memory_store['users']) + 1}"
            user['_id'] = user_id
            memory_store['users'].append(user)
        
        return jsonify({
            'message': 'User registered successfully',
            'user_id': user_id
        }), 201
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/login', methods=['POST'])
def login():
    """
    Authenticate user login.
    
    Request body:
        {
            "email": "john@example.com",
            "password": "securepassword"
        }
    
    Returns:
        Success: {"message": "Login successful", "user": {...}}
        Error: {"error": "Error message"}
    """
    try:
        data = request.json
        
        # Validate required fields
        if 'email' not in data or 'password' not in data:
            return jsonify({'error': 'Email and password are required'}), 400
        
        # Find user
        user = get_user_by_email(data['email'])
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Verify password
        if user['password'] != hash_password(data['password']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Return user info (excluding password)
        user_response = serialize_doc(user)
        del user_response['password']
        
        return jsonify({
            'message': 'Login successful',
            'user': user_response
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================
# CAMPAIGN ROUTES
# ============================================================

@app.route('/campaigns', methods=['GET'])
def get_campaigns():
    """
    Get all campaigns.
    
    Query parameters:
        - category: Filter by category
        - status: Filter by status (active, funded, expired)
    
    Returns:
        List of campaigns
    """
    try:
        # Get query parameters
        category = request.args.get('category')
        status = request.args.get('status')
        
        # Build query
        query = {}
        if category:
            query['category'] = category
        if status:
            query['status'] = status
        
        # Fetch campaigns
        if db is not None:
            campaigns = list(campaigns_collection.find(query).sort('created_at', -1))
            campaigns = [serialize_doc(c) for c in campaigns]
        else:
            campaigns = memory_store['campaigns']
            if category:
                campaigns = [c for c in campaigns if c.get('category') == category]
            if status:
                campaigns = [c for c in campaigns if c.get('status') == status]
        
        return jsonify({'campaigns': campaigns}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/create-campaign', methods=['POST'])
def create_campaign():
    """
    Create a new campaign.
    
    Request body:
        {
            "title": "AI Startup",
            "description": "AI based product",
            "goal": 10000,
            "deadline": "2026-05-01",
            "category": "Technology",
            "creator_id": "user123",
            "image_url": "https://..."
        }
    
    Returns:
        Success: {"message": "Campaign created", "campaign_id": "...", "prediction": {...}}
    """
    try:
        data = request.json
        
        # Validate required fields
        required_fields = ['title', 'description', 'goal', 'deadline', 'category', 'creator_id']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Calculate campaign duration
        deadline = datetime.strptime(data['deadline'], '%Y-%m-%d')
        launched = datetime.utcnow()
        duration = (deadline - launched).days
        
        if duration <= 0:
            return jsonify({'error': 'Deadline must be in the future'}), 400
        
        # Get prediction before creating campaign
        prediction_result = None
        if ml_model:
            try:
                prediction_data = {
                    'goal': float(data['goal']),
                    'category': data['category'],
                    'country': data.get('country', 'US'),
                    'duration': duration
                }
                prediction_result = make_prediction(prediction_data)
            except Exception as e:
                print(f"Prediction error: {e}")
        
        # Create campaign document
        campaign = {
            'title': data['title'],
            'description': data['description'],
            'goal': float(data['goal']),
            'raised': 0,
            'deadline': data['deadline'],
            'category': data['category'],
            'creator_id': data['creator_id'],
            'image_url': data.get('image_url', ''),
            'created_at': launched.isoformat(),
            'duration': duration,
            'country': data.get('country', 'US'),
            'status': 'active',
            'investors': [],
            'prediction': prediction_result
        }
        
        # Save to database
        if db is not None:
            result = campaigns_collection.insert_one(campaign)
            campaign_id = str(result.inserted_id)
        else:
            campaign_id = f"campaign_{len(memory_store['campaigns']) + 1}"
            campaign['_id'] = campaign_id
            memory_store['campaigns'].append(campaign)
        
        return jsonify({
            'message': 'Campaign created successfully',
            'campaign_id': campaign_id,
            'prediction': prediction_result
        }), 201
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/campaign/<campaign_id>', methods=['GET'])
def get_campaign(campaign_id):
    """
    Get a specific campaign by ID.
    
    Returns:
        Campaign details
    """
    try:
        if db is not None:
            try:
                campaign = campaigns_collection.find_one({'_id': ObjectId(campaign_id)})
            except:
                campaign = None
        else:
            campaign = None
            for c in memory_store['campaigns']:
                if c['_id'] == campaign_id:
                    campaign = c
                    break
        
        if not campaign:
            return jsonify({'error': 'Campaign not found'}), 404
        
        # Get campaign investments
        if db is not None:
            investments = list(investments_collection.find({'campaign_id': campaign_id}))
            investments = [serialize_doc(i) for i in investments]
        else:
            investments = [i for i in memory_store['investments'] if i.get('campaign_id') == campaign_id]
        
        campaign = serialize_doc(campaign)
        campaign['investments'] = investments
        
        # Get blockchain transactions for this campaign
        blockchain_txs = blockchain.get_transactions_by_campaign(campaign_id)
        campaign['blockchain_transactions'] = blockchain_txs
        
        return jsonify({'campaign': campaign}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================
# INVESTMENT ROUTES
# ============================================================

@app.route('/invest', methods=['POST'])
def invest():
    """
    Make an investment in a campaign.
    
    Request body:
        {
            "campaign_id": "...",
            "investor_id": "...",
            "amount": 500
        }
    
    Returns:
        Success: {"message": "Investment successful", "transaction_hash": "..."}
    """
    try:
        data = request.json
        
        # Validate required fields
        required_fields = ['campaign_id', 'investor_id', 'amount']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        amount = float(data['amount'])
        if amount <= 0:
            return jsonify({'error': 'Investment amount must be positive'}), 400
        
        # Get campaign
        campaign_id = data['campaign_id']
        if db is not None:
            try:
                campaign = campaigns_collection.find_one({'_id': ObjectId(campaign_id)})
            except:
                campaign = None
        else:
            campaign = None
            for c in memory_store['campaigns']:
                if c['_id'] == campaign_id:
                    campaign = c
                    break
        
        if not campaign:
            return jsonify({'error': 'Campaign not found'}), 404
        
        # Check if campaign is still active
        if campaign.get('status') != 'active':
            return jsonify({'error': 'Campaign is no longer accepting investments'}), 400
        
        # Create investment record
        investment = {
            'campaign_id': campaign_id,
            'investor_id': data['investor_id'],
            'amount': amount,
            'timestamp': datetime.utcnow().isoformat()
        }
        
        # Add to blockchain
        block = blockchain.add_transaction(
            campaign_id=campaign_id,
            investor_id=data['investor_id'],
            amount=amount
        )
        
        investment['transaction_hash'] = block['hash']
        
        # Save investment
        if db is not None:
            investments_collection.insert_one(investment)
            
            # Update campaign raised amount
            new_raised = campaign['raised'] + amount
            update_data = {
                'raised': new_raised,
                '$push': {'investors': data['investor_id']}
            }
            
            # Check if goal is reached
            if new_raised >= campaign['goal']:
                update_data['status'] = 'funded'
            
            campaigns_collection.update_one(
                {'_id': ObjectId(campaign_id)},
                {'$set': {'raised': new_raised}, '$push': {'investors': data['investor_id']}}
            )
            
            # Update user investment history
            users_collection.update_one(
                {'_id': ObjectId(data['investor_id'])},
                {'$push': {'investment_history': {
                    'campaign_id': campaign_id,
                    'amount': amount,
                    'category': campaign.get('category'),
                    'timestamp': investment['timestamp']
                }}}
            )
        else:
            memory_store['investments'].append(investment)
            for c in memory_store['campaigns']:
                if c['_id'] == campaign_id:
                    c['raised'] += amount
                    if data['investor_id'] not in c.get('investors', []):
                        c.setdefault('investors', []).append(data['investor_id'])
                    break
        
        return jsonify({
            'message': 'Investment successful',
            'transaction_hash': block['hash'],
            'block_index': block['index'],
            'investment': serialize_doc(investment)
        }), 201
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/transactions', methods=['GET'])
def get_transactions():
    """
    Get all blockchain transactions.
    
    Query parameters:
        - investor_id: Filter by investor
        - campaign_id: Filter by campaign
    
    Returns:
        List of transactions from blockchain
    """
    try:
        investor_id = request.args.get('investor_id')
        campaign_id = request.args.get('campaign_id')
        
        if investor_id:
            transactions = blockchain.get_transactions_by_investor(investor_id)
        elif campaign_id:
            transactions = blockchain.get_transactions_by_campaign(campaign_id)
        else:
            transactions = blockchain.get_chain()
        
        # Add blockchain summary
        summary = blockchain.get_chain_summary()
        
        return jsonify({
            'transactions': transactions,
            'summary': summary
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================
# ML PREDICTION ROUTES
# ============================================================

def make_prediction(data):
    """
    Internal function to make campaign success prediction.
    
    Args:
        data: Dictionary with goal, category, country, duration
    
    Returns:
        Dictionary with prediction results
    """
    if not ml_model:
        return {
            'success_probability': 0.5,
            'prediction': 'Model not available',
            'message': 'ML model not loaded. Run train_model.py first.'
        }
    
    try:
        # Create input dataframe
        input_data = pd.DataFrame([{
            'goal': float(data['goal']),
            'main_category': data.get('category', 'Technology'),
            'country': data.get('country', 'US'),
            'campaign_duration': int(data.get('duration', 30))
        }])
        
        # Get prediction probability
        if hasattr(ml_model, 'predict_proba'):
            probabilities = ml_model.predict_proba(input_data)[0]
            success_probability = float(probabilities[1])  # Probability of success (class 1)
        else:
            prediction = ml_model.predict(input_data)[0]
            success_probability = float(prediction)
        
        # Determine prediction label
        if success_probability >= 0.7:
            prediction_label = 'Highly Likely to Succeed'
        elif success_probability >= 0.5:
            prediction_label = 'Likely Successful'
        elif success_probability >= 0.3:
            prediction_label = 'Uncertain'
        else:
            prediction_label = 'Likely to Fail'
        
        return {
            'success_probability': round(success_probability, 2),
            'prediction': prediction_label,
            'confidence': 'High' if abs(success_probability - 0.5) > 0.3 else 'Medium' if abs(success_probability - 0.5) > 0.15 else 'Low'
        }
    
    except Exception as e:
        print(f"Prediction error: {e}")
        return {
            'success_probability': 0.5,
            'prediction': 'Prediction Error',
            'message': str(e)
        }


@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict campaign success probability using ML model.
    
    Request body:
        {
            "goal": 10000,
            "category": "Technology",
            "country": "US",
            "duration": 30
        }
    
    Returns:
        {
            "success_probability": 0.84,
            "prediction": "Likely Successful"
        }
    """
    try:
        data = request.json
        
        # Validate required fields
        if 'goal' not in data:
            return jsonify({'error': 'Goal amount is required'}), 400
        
        result = make_prediction(data)
        return jsonify(result), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================
# RECOMMENDATION ROUTES
# ============================================================

@app.route('/recommendations/<user_id>', methods=['GET'])
def get_recommendations(user_id):
    """
    Get personalized campaign recommendations for a user.
    
    Recommendation strategies:
        1. Category similarity based on user's investment history
        2. Popular campaigns with high success probability
        3. Similar goal amounts to previous investments
    
    Returns:
        List of recommended campaigns
    """
    try:
        # Get user's investment history
        user = get_user_by_id(user_id)
        
        # Get user preferences and history
        preferred_categories = []
        invested_campaign_ids = []
        
        if user:
            # Extract categories from investment history
            investment_history = user.get('investment_history', [])
            for inv in investment_history:
                if inv.get('category'):
                    preferred_categories.append(inv['category'])
                if inv.get('campaign_id'):
                    invested_campaign_ids.append(inv['campaign_id'])
            
            # Add explicit preferences
            preferred_categories.extend(user.get('preferences', {}).get('categories', []))
        
        # Get all active campaigns
        if db is not None:
            all_campaigns = list(campaigns_collection.find({'status': 'active'}).sort('created_at', -1))
            all_campaigns = [serialize_doc(c) for c in all_campaigns]
        else:
            all_campaigns = [c for c in memory_store['campaigns'] if c.get('status') == 'active']
        
        # Filter out already invested campaigns
        available_campaigns = [c for c in all_campaigns if c['_id'] not in invested_campaign_ids]
        
        # Score campaigns based on preference matching
        scored_campaigns = []
        for campaign in available_campaigns:
            score = 0
            
            # Category match bonus
            if campaign.get('category') in preferred_categories:
                score += 50
                # Frequency bonus
                score += preferred_categories.count(campaign['category']) * 10
            
            # High success probability bonus
            if campaign.get('prediction', {}).get('success_probability', 0) > 0.7:
                score += 30
            elif campaign.get('prediction', {}).get('success_probability', 0) > 0.5:
                score += 15
            
            # Progress bonus (campaigns close to goal)
            if campaign.get('goal', 1) > 0:
                progress = campaign.get('raised', 0) / campaign['goal']
                if 0.5 <= progress < 1.0:
                    score += 20
            
            # Recency bonus
            score += 5  # New campaigns get a small boost
            
            scored_campaigns.append((campaign, score))
        
        # Sort by score (descending)
        scored_campaigns.sort(key=lambda x: x[1], reverse=True)
        
        # Prepare recommendations
        recommendations = []
        for campaign, score in scored_campaigns[:10]:  # Top 10 recommendations
            campaign['recommendation_score'] = score
            campaign['recommendation_reason'] = get_recommendation_reason(campaign, preferred_categories)
            recommendations.append(campaign)
        
        # If no personalized recommendations, return popular campaigns
        if not recommendations:
            recommendations = available_campaigns[:10]
            for r in recommendations:
                r['recommendation_reason'] = 'Popular Campaign'
        
        return jsonify({
            'recommendations': recommendations,
            'user_preferences': list(set(preferred_categories))
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def get_recommendation_reason(campaign, preferred_categories):
    """Generate a human-readable recommendation reason."""
    reasons = []
    
    if campaign.get('category') in preferred_categories:
        reasons.append(f"Based on your interest in {campaign['category']}")
    
    if campaign.get('prediction', {}).get('success_probability', 0) > 0.7:
        reasons.append("High success probability")
    
    if campaign.get('goal', 1) > 0:
        progress = campaign.get('raised', 0) / campaign['goal']
        if progress >= 0.5:
            reasons.append(f"{int(progress * 100)}% funded")
    
    return reasons[0] if reasons else "Recommended for you"


# ============================================================
# ADDITIONAL UTILITY ROUTES
# ============================================================

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'database': 'connected' if db is not None else 'in-memory',
        'ml_model': 'loaded' if ml_model is not None else 'not loaded',
        'blockchain_blocks': blockchain.get_chain_length()
    }), 200


@app.route('/categories', methods=['GET'])
def get_categories():
    """Get list of available campaign categories."""
    categories = [
        'Technology',
        'Art',
        'Music',
        'Film & Video',
        'Games',
        'Design',
        'Food',
        'Fashion',
        'Publishing',
        'Photography',
        'Comics',
        'Theater',
        'Crafts',
        'Dance',
        'Journalism'
    ]
    return jsonify({'categories': categories}), 200


@app.route('/blockchain/validate', methods=['GET'])
def validate_blockchain():
    """Validate the blockchain integrity."""
    is_valid = blockchain.validate_chain()
    summary = blockchain.get_chain_summary()
    
    return jsonify({
        'is_valid': is_valid,
        'summary': summary
    }), 200


@app.route('/user/<user_id>', methods=['GET'])
def get_user_profile(user_id):
    """Get user profile and statistics."""
    try:
        user = get_user_by_id(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        user = serialize_doc(user)
        del user['password']  # Don't expose password
        
        # Get user's investments
        if db is not None:
            investments = list(investments_collection.find({'investor_id': user_id}))
            investments = [serialize_doc(i) for i in investments]
        else:
            investments = [i for i in memory_store['investments'] if i.get('investor_id') == user_id]
        
        # Get user's campaigns (if startup)
        if db is not None:
            campaigns = list(campaigns_collection.find({'creator_id': user_id}))
            campaigns = [serialize_doc(c) for c in campaigns]
        else:
            campaigns = [c for c in memory_store['campaigns'] if c.get('creator_id') == user_id]
        
        # Calculate statistics
        total_invested = sum(i.get('amount', 0) for i in investments)
        total_raised = sum(c.get('raised', 0) for c in campaigns)
        
        user['statistics'] = {
            'total_investments': len(investments),
            'total_invested': total_invested,
            'campaigns_created': len(campaigns),
            'total_raised': total_raised
        }
        
        user['investments'] = investments
        user['campaigns'] = campaigns
        
        return jsonify({'user': user}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================
# ERROR HANDLERS
# ============================================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Resource not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500


# ============================================================
# MAIN ENTRY POINT
# ============================================================

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("CROWDFUNDING BLOCKCHAIN PLATFORM - BACKEND SERVER")
    print("=" * 60)
    print(f"\nServer starting on http://localhost:5000")
    print(f"Database: {'MongoDB' if db is not None else 'In-Memory (Demo Mode)'}")
    print(f"ML Model: {'Loaded' if ml_model is not None else 'Not Loaded'}")
    print(f"Blockchain: {blockchain.get_chain_length()} blocks\n")
    
    # Run the Flask development server
    app.run(debug=True, host='0.0.0.0', port=5000)
