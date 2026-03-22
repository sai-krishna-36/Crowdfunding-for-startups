"""
train_model.py
==============
This script trains machine learning models to predict Kickstarter campaign success.

Models trained:
    1. Support Vector Machine (SVC)
    2. Random Forest Classifier
    3. Neural Network (MLPClassifier)

Features used:
    - goal: Campaign funding goal
    - main_category: Campaign category
    - country: Country of origin
    - campaign_duration: Duration in days (deadline - launched)

Target variable:
    - state: 1 (successful) or 0 (failed)

Output:
    - model.pkl: Best performing model saved using joblib

Usage:
    python train_model.py
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
import warnings

warnings.filterwarnings('ignore')


def load_and_preprocess_data():
    """
    Load the merged dataset and perform preprocessing.
    
    Returns:
        tuple: Preprocessed features (X) and target (y)
    """
    # Load merged dataset
    dataset_dir = os.path.join(os.path.dirname(__file__), '..', 'dataset')
    data_path = os.path.join(dataset_dir, 'kickstarter_merged.csv')
    
    print("=" * 70)
    print("KICKSTARTER CAMPAIGN SUCCESS PREDICTION - MODEL TRAINING")
    print("=" * 70)
    
    print("\n[1/6] Loading merged dataset...")
    df = pd.read_csv(data_path, encoding='latin-1')
    df = df.sample(70000, random_state=42)
    print(f"      Loaded {len(df)} records")
    
    # Display initial state distribution
    print(f"\n      Initial state distribution:")
    print(df['state'].value_counts())
    
    # Step 2: Filter out unwanted states
    print("\n[2/6] Filtering dataset...")
    valid_states = ['successful', 'failed']
    df = df[df['state'].isin(valid_states)]
    print(f"      Records after filtering (successful/failed only): {len(df)}")
    
    # Step 3: Convert target variable
    print("\n[3/6] Converting target variable...")
    df['state'] = df['state'].map({'successful': 1, 'failed': 0})
    print(f"      Successful campaigns (1): {(df['state'] == 1).sum()}")
    print(f"      Failed campaigns (0): {(df['state'] == 0).sum()}")
    
    # Step 4: Handle date columns and create campaign_duration
    print("\n[4/6] Feature engineering...")
    
    # Convert dates to datetime
    df['launched'] = pd.to_datetime(df['launched'], errors='coerce')
    df['deadline'] = pd.to_datetime(df['deadline'], errors='coerce')
    
    # Calculate campaign duration in days
    df['campaign_duration'] = (df['deadline'] - df['launched']).dt.days
    print(f"      Created 'campaign_duration' feature")
    
    # Step 5: Handle missing values
    print("\n[5/6] Handling missing values...")
    initial_count = len(df)
    
    # Select features and target
    feature_columns = ['goal', 'main_category', 'country', 'campaign_duration']
    
    # Check which columns exist
    available_columns = []
    for col in feature_columns:
        if col in df.columns:
            available_columns.append(col)
        else:
            # Try to find alternative column names
            if col == 'main_category' and 'category' in df.columns:
                df['main_category'] = df['category']
                available_columns.append('main_category')
    
    print(f"      Available features: {available_columns}")
    
    # Create feature dataframe
    df_features = df[available_columns + ['state']].copy()
    
    # Drop rows with missing values
    df_features = df_features.dropna()
    final_count = len(df_features)
    print(f"      Rows removed due to missing values: {initial_count - final_count}")
    print(f"      Final dataset size: {final_count}")
    
    # Separate features and target
    X = df_features[available_columns]
    y = df_features['state']
    
    # Step 6: Display feature summary
    print("\n[6/6] Feature summary:")
    print(f"      Features: {list(X.columns)}")
    print(f"      Target: state (1=successful, 0=failed)")
    print(f"      Dataset shape: {X.shape}")
    
    return X, y, available_columns


def create_preprocessor(numeric_features, categorical_features):
    """
    Create a preprocessing pipeline for numeric and categorical features.
    
    Args:
        numeric_features: List of numeric column names
        categorical_features: List of categorical column names
    
    Returns:
        ColumnTransformer: Preprocessing pipeline
    """
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), categorical_features)
        ],
        remainder='passthrough'
    )
    return preprocessor


def train_and_evaluate_models(X_train, X_test, y_train, y_test, preprocessor):
    """
    Train and evaluate three ML models: SVM, Random Forest, and Neural Network.
    
    Args:
        X_train, X_test: Training and testing features
        y_train, y_test: Training and testing targets
        preprocessor: Preprocessing pipeline
    
    Returns:
        dict: Dictionary containing trained models and their performance metrics
    """
    print("\n" + "=" * 70)
    print("TRAINING MACHINE LEARNING MODELS")
    print("=" * 70)
    
    models = {
        'SVM': SVC(kernel='rbf', probability=True, random_state=42),
        'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1),
        'Neural Network': MLPClassifier(hidden_layer_sizes=(100, 50), max_iter=500, random_state=42)
    }
    
    results = {}
    
    for name, model in models.items():
        print(f"\n{'─' * 70}")
        print(f"Training {name}...")
        print('─' * 70)
        
        # Create pipeline with preprocessor and model
        pipeline = Pipeline([
            ('preprocessor', preprocessor),
            ('classifier', model)
        ])
        
        # Train the model
        pipeline.fit(X_train, y_train)
        
        # Make predictions
        y_pred = pipeline.predict(X_test)
        
        # Calculate accuracy
        accuracy = accuracy_score(y_test, y_pred)
        
        # Store results
        results[name] = {
            'pipeline': pipeline,
            'accuracy': accuracy,
            'predictions': y_pred
        }
        
        # Print results
        print(f"\nAccuracy: {accuracy * 100:.2f}%")
        print(f"\nClassification Report:")
        print(classification_report(y_test, y_pred, target_names=['Failed', 'Successful']))
    
    return results


def display_model_comparison(results):
    """
    Display a comparison table of all model performances.
    
    Args:
        results: Dictionary containing model results
    """
    print("\n" + "=" * 70)
    print("MODEL COMPARISON TABLE")
    print("=" * 70)
    
    print("\n{:<20} {:<15}".format("Model", "Accuracy"))
    print("-" * 35)
    
    for model_name, model_data in sorted(results.items(), key=lambda x: x[1]['accuracy'], reverse=True):
        print("{:<20} {:<15.2f}%".format(model_name, model_data['accuracy'] * 100))
    
    # Find best model
    best_model_name = max(results, key=lambda x: results[x]['accuracy'])
    best_accuracy = results[best_model_name]['accuracy']
    
    print("-" * 35)
    print(f"\nBest Model: {best_model_name} ({best_accuracy * 100:.2f}%)")
    
    return best_model_name


def save_model(pipeline, model_name):
    """
    Save the best performing model using joblib.
    
    Args:
        pipeline: Trained model pipeline
        model_name: Name of the model
    """
    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
    
    print("\n" + "=" * 70)
    print("SAVING MODEL")
    print("=" * 70)
    
    joblib.dump(pipeline, model_path)
    print(f"\nBest model ({model_name}) saved to: model.pkl")
    
    # Verify the saved model
    loaded_model = joblib.load(model_path)
    print("Model verification: Successfully loaded")
    
    return model_path


def main():
    """
    Main function to orchestrate the model training process.
    """
    # Load and preprocess data
    X, y, available_columns = load_and_preprocess_data()
    
    # Define feature types
    numeric_features = ['goal', 'campaign_duration']
    categorical_features = ['main_category', 'country']
    
    # Filter to only available features
    numeric_features = [f for f in numeric_features if f in available_columns]
    categorical_features = [f for f in categorical_features if f in available_columns]
    
    print(f"\n      Numeric features: {numeric_features}")
    print(f"      Categorical features: {categorical_features}")
    
    # Split dataset: 80% training, 20% testing
    print("\n" + "=" * 70)
    print("SPLITTING DATASET")
    print("=" * 70)
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"\nTraining set: {len(X_train)} samples ({len(X_train)/len(X)*100:.1f}%)")
    print(f"Testing set: {len(X_test)} samples ({len(X_test)/len(X)*100:.1f}%)")
    
    # Create preprocessor
    preprocessor = create_preprocessor(numeric_features, categorical_features)
    
    # Train and evaluate models
    results = train_and_evaluate_models(X_train, X_test, y_train, y_test, preprocessor)
    
    # Display comparison
    best_model_name = display_model_comparison(results)
    
    # Save the best model
    save_model(results[best_model_name]['pipeline'], best_model_name)
    
    print("\n" + "=" * 70)
    print("TRAINING COMPLETED SUCCESSFULLY!")
    print("=" * 70)
    
    return results


if __name__ == "__main__":
    results = main()
