"""
blockchain.py
=============
A simple blockchain implementation for recording crowdfunding transactions.

This module provides a blockchain class that creates immutable records of
investment transactions between investors and campaigns.

Each block contains:
    - index: Block number in the chain
    - timestamp: Time of block creation
    - campaign_id: ID of the funded campaign
    - investor_id: ID of the investor
    - amount: Investment amount
    - previous_hash: Hash of the previous block
    - hash: Current block's hash

Usage:
    from blockchain import Blockchain
    
    bc = Blockchain()
    bc.add_transaction(campaign_id, investor_id, amount)
    chain = bc.get_chain()
"""

import hashlib
import json
from datetime import datetime


class Block:
    """
    Represents a single block in the blockchain.
    
    Attributes:
        index (int): Position of the block in the chain
        timestamp (str): ISO format timestamp of block creation
        campaign_id (str): ID of the funded campaign
        investor_id (str): ID of the investor making the investment
        amount (float): Investment amount
        previous_hash (str): Hash of the previous block
        hash (str): SHA-256 hash of this block
    """
    
    def __init__(self, index, timestamp, campaign_id, investor_id, amount, previous_hash):
        """
        Initialize a new block.
        
        Args:
            index: Block position in the chain
            timestamp: Time of block creation
            campaign_id: ID of the funded campaign
            investor_id: ID of the investor
            amount: Investment amount
            previous_hash: Hash of the previous block
        """
        self.index = index
        self.timestamp = timestamp
        self.campaign_id = campaign_id
        self.investor_id = investor_id
        self.amount = amount
        self.previous_hash = previous_hash
        self.hash = self.calculate_hash()
    
    def calculate_hash(self):
        """
        Calculate the SHA-256 hash of the block.
        
        Returns:
            str: Hexadecimal hash string
        """
        block_data = json.dumps({
            'index': self.index,
            'timestamp': self.timestamp,
            'campaign_id': self.campaign_id,
            'investor_id': self.investor_id,
            'amount': self.amount,
            'previous_hash': self.previous_hash
        }, sort_keys=True).encode()
        
        return hashlib.sha256(block_data).hexdigest()
    
    def to_dict(self):
        """
        Convert block to dictionary representation.
        
        Returns:
            dict: Block data as dictionary
        """
        return {
            'index': self.index,
            'timestamp': self.timestamp,
            'campaign_id': self.campaign_id,
            'investor_id': self.investor_id,
            'amount': self.amount,
            'previous_hash': self.previous_hash,
            'hash': self.hash
        }


class Blockchain:
    """
    A simple blockchain implementation for recording investment transactions.
    
    The blockchain maintains an immutable ledger of all investments made
    on the crowdfunding platform.
    
    Attributes:
        chain (list): List of Block objects
    """
    
    def __init__(self):
        """
        Initialize the blockchain with a genesis block.
        """
        self.chain = []
        self._create_genesis_block()
    
    def _create_genesis_block(self):
        """
        Create the first block in the chain (genesis block).
        
        The genesis block has no previous hash and serves as the
        foundation for the entire blockchain.
        """
        genesis_block = Block(
            index=0,
            timestamp=datetime.utcnow().isoformat(),
            campaign_id="genesis",
            investor_id="genesis",
            amount=0,
            previous_hash="0"
        )
        self.chain.append(genesis_block)
    
    def get_latest_block(self):
        """
        Get the most recent block in the chain.
        
        Returns:
            Block: The latest block
        """
        return self.chain[-1]
    
    def create_block(self, campaign_id, investor_id, amount):
        """
        Create a new block with transaction data.
        
        Args:
            campaign_id (str): ID of the funded campaign
            investor_id (str): ID of the investor
            amount (float): Investment amount
        
        Returns:
            Block: The newly created block
        """
        latest_block = self.get_latest_block()
        
        new_block = Block(
            index=latest_block.index + 1,
            timestamp=datetime.utcnow().isoformat(),
            campaign_id=campaign_id,
            investor_id=investor_id,
            amount=amount,
            previous_hash=latest_block.hash
        )
        
        return new_block
    
    def hash_block(self, block):
        """
        Calculate the hash of a block.
        
        Args:
            block (Block): The block to hash
        
        Returns:
            str: SHA-256 hash of the block
        """
        return block.calculate_hash()
    
    def add_transaction(self, campaign_id, investor_id, amount):
        """
        Add a new investment transaction to the blockchain.
        
        This creates a new block containing the transaction details
        and appends it to the chain.
        
        Args:
            campaign_id (str): ID of the funded campaign
            investor_id (str): ID of the investor
            amount (float): Investment amount
        
        Returns:
            dict: The new block's data as a dictionary
        """
        new_block = self.create_block(campaign_id, investor_id, amount)
        self.chain.append(new_block)
        
        return new_block.to_dict()
    
    def get_chain(self):
        """
        Get the entire blockchain as a list of dictionaries.
        
        Returns:
            list: All blocks in the chain as dictionaries
        """
        return [block.to_dict() for block in self.chain]
    
    def get_transaction_by_hash(self, transaction_hash):
        """
        Find a transaction by its hash.
        
        Args:
            transaction_hash (str): The hash to search for
        
        Returns:
            dict or None: The block if found, None otherwise
        """
        for block in self.chain:
            if block.hash == transaction_hash:
                return block.to_dict()
        return None
    
    def get_transactions_by_investor(self, investor_id):
        """
        Get all transactions made by a specific investor.
        
        Args:
            investor_id (str): ID of the investor
        
        Returns:
            list: All blocks/transactions by this investor
        """
        transactions = []
        for block in self.chain:
            if block.investor_id == investor_id:
                transactions.append(block.to_dict())
        return transactions
    
    def get_transactions_by_campaign(self, campaign_id):
        """
        Get all transactions for a specific campaign.
        
        Args:
            campaign_id (str): ID of the campaign
        
        Returns:
            list: All blocks/transactions for this campaign
        """
        transactions = []
        for block in self.chain:
            if block.campaign_id == campaign_id:
                transactions.append(block.to_dict())
        return transactions
    
    def validate_chain(self):
        """
        Validate the integrity of the blockchain.
        
        Checks that:
        1. Each block's hash is correctly calculated
        2. Each block's previous_hash matches the hash of the previous block
        
        Returns:
            bool: True if chain is valid, False otherwise
        """
        for i in range(1, len(self.chain)):
            current_block = self.chain[i]
            previous_block = self.chain[i - 1]
            
            # Check if current hash is valid
            if current_block.hash != current_block.calculate_hash():
                return False
            
            # Check if previous hash matches
            if current_block.previous_hash != previous_block.hash:
                return False
        
        return True
    
    def get_chain_length(self):
        """
        Get the number of blocks in the chain.
        
        Returns:
            int: Number of blocks
        """
        return len(self.chain)
    
    def get_chain_summary(self):
        """
        Get a summary of the blockchain.
        
        Returns:
            dict: Summary statistics
        """
        total_amount = sum(block.amount for block in self.chain)
        unique_investors = len(set(block.investor_id for block in self.chain if block.investor_id != "genesis"))
        unique_campaigns = len(set(block.campaign_id for block in self.chain if block.campaign_id != "genesis"))
        
        return {
            'total_blocks': len(self.chain),
            'total_transactions': len(self.chain) - 1,  # Exclude genesis
            'total_amount_invested': total_amount,
            'unique_investors': unique_investors,
            'unique_campaigns': unique_campaigns,
            'is_valid': self.validate_chain()
        }


# Create a global blockchain instance for the application
blockchain = Blockchain()


def get_blockchain():
    """
    Get the global blockchain instance.
    
    Returns:
        Blockchain: The global blockchain instance
    """
    return blockchain


def reset_blockchain():
    """
    Reset the blockchain (useful for testing).
    
    Returns:
        Blockchain: A new blockchain instance
    """
    global blockchain
    blockchain = Blockchain()
    return blockchain


# Example usage and testing
if __name__ == "__main__":
    print("=" * 60)
    print("BLOCKCHAIN MODULE TEST")
    print("=" * 60)
    
    # Create a new blockchain
    bc = Blockchain()
    
    # Add some test transactions
    print("\nAdding test transactions...")
    
    tx1 = bc.add_transaction("campaign_001", "investor_001", 500)
    print(f"Transaction 1: {tx1['hash'][:16]}...")
    
    tx2 = bc.add_transaction("campaign_001", "investor_002", 750)
    print(f"Transaction 2: {tx2['hash'][:16]}...")
    
    tx3 = bc.add_transaction("campaign_002", "investor_001", 1000)
    print(f"Transaction 3: {tx3['hash'][:16]}...")
    
    # Validate chain
    print(f"\nBlockchain valid: {bc.validate_chain()}")
    
    # Get chain summary
    summary = bc.get_chain_summary()
    print(f"\nChain Summary:")
    print(f"  Total blocks: {summary['total_blocks']}")
    print(f"  Total transactions: {summary['total_transactions']}")
    print(f"  Total invested: ${summary['total_amount_invested']}")
    print(f"  Unique investors: {summary['unique_investors']}")
    print(f"  Unique campaigns: {summary['unique_campaigns']}")
    
    # Get full chain
    print(f"\nFull blockchain:")
    for block in bc.get_chain():
        print(f"  Block {block['index']}: {block['hash'][:16]}...")
    
    print("\n" + "=" * 60)
    print("TEST COMPLETED SUCCESSFULLY!")
    print("=" * 60)
