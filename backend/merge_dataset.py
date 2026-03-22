"""
merge_dataset.py
================
This script merges two Kickstarter dataset CSV files into a single dataset.

Input files:
    - ks-projects-201612.csv
    - ks-projects-201801.csv

Output file:
    - kickstarter_merged.csv

Usage:
    python merge_dataset.py
"""

import pandas as pd
import os

def merge_datasets():
    """
    Load both Kickstarter CSV files and merge them into a single dataset.
    
    Returns:
        pd.DataFrame: Merged dataset
    """
    # Define paths to dataset files
    dataset_dir = os.path.join(os.path.dirname(__file__), '..', 'dataset')
    file1 = os.path.join(dataset_dir, 'ks-projects-201612.csv')
    file2 = os.path.join(dataset_dir, 'ks-projects-201801.csv')
    output_file = os.path.join(dataset_dir, 'kickstarter_merged.csv')
    
    print("=" * 60)
    print("KICKSTARTER DATASET MERGER")
    print("=" * 60)
    
    # Load the first CSV file
    print(f"\n[1/4] Loading {os.path.basename(file1)}...")
    try:
        df1 = pd.read_csv(file1, encoding='latin-1')
        print(f"      Loaded {len(df1)} records")
        print(f"      Columns: {list(df1.columns)}")
    except Exception as e:
        print(f"      Error loading file: {e}")
        return None
    
    # Load the second CSV file
    print(f"\n[2/4] Loading {os.path.basename(file2)}...")
    try:
        df2 = pd.read_csv(file2, encoding='latin-1')
        print(f"      Loaded {len(df2)} records")
        print(f"      Columns: {list(df2.columns)}")
    except Exception as e:
        print(f"      Error loading file: {e}")
        return None
    
    # Merge datasets using concat
    print("\n[3/4] Merging datasets...")
    
    # Normalize column names (handle potential column name differences)
    df1.columns = df1.columns.str.strip().str.lower()
    df2.columns = df2.columns.str.strip().str.lower()
    
    # Find common columns between both datasets
    common_columns = list(set(df1.columns) & set(df2.columns))
    print(f"      Common columns: {common_columns}")
    
    # Use only common columns for merging
    df1_filtered = df1[common_columns]
    df2_filtered = df2[common_columns]
    
    # Concatenate the dataframes
    merged_df = pd.concat([df1_filtered, df2_filtered], ignore_index=True)
    
    # Remove duplicate rows
    initial_count = len(merged_df)
    merged_df = merged_df.drop_duplicates()
    duplicates_removed = initial_count - len(merged_df)
    
    print(f"      Total records after merge: {len(merged_df)}")
    print(f"      Duplicates removed: {duplicates_removed}")
    
    # Save merged dataset
    print(f"\n[4/4] Saving merged dataset to {os.path.basename(output_file)}...")
    merged_df.to_csv(output_file, index=False)
    print(f"      Successfully saved {len(merged_df)} records")
    
    # Display dataset summary
    print("\n" + "=" * 60)
    print("DATASET SUMMARY")
    print("=" * 60)
    print(f"\nShape: {merged_df.shape}")
    print(f"\nColumns: {list(merged_df.columns)}")
    print(f"\nData types:\n{merged_df.dtypes}")
    print(f"\nState distribution:\n{merged_df['state'].value_counts()}")
    
    print("\n" + "=" * 60)
    print("MERGE COMPLETED SUCCESSFULLY!")
    print("=" * 60)
    
    return merged_df


if __name__ == "__main__":
    merged_data = merge_datasets()
