const sha256 = require('sha256');
const nodeUrl = process.argv[3];

const { v4: uuidv4 } = require('uuid');

//Struktur Data Block
class Block {
    constructor(index, timestamp, nonce, previousHash, hash, transactions) {
        this.index = index;
        this.timestamp = timestamp;
        this.nonce = nonce;
        this.previousHash = previousHash;
        this.hash = hash;
        this.transactions = transactions;
    }
}

//Class Blockchain dan Constructor
class Blockchain {
    constructor() {
        this.chain = [];
        this.pendingTransaction = [];

        this.nodeUrl = nodeUrl;
        this.networkNodes = [];

        this.createNewBlock(100, '0', 'Genesis block');
    }

    //Method creatNewBlock
    createNewBlock(nonce, prevBlockHash, hash) {
    const newBlock = new Block(
        this.chain.length + 1,
        Date.now(),
        nonce,
        prevBlockHash,
        hash,
        this.pendingTransaction 
    );

    this.pendingTransaction = [];
    this.chain.push(newBlock);

    return newBlock;
    }
    
    //Method getLatestBlock
    getLatestBlock() {
    return this.chain[this.chain.length - 1];
    }

    //Method makeNewTransaction
    makeNewTransaction(amount, sender, recipient) {
    const transaction = {
        amount: amount,
        sender: sender,
        recipient: recipient,
        id: uuidv4().split('-').join('')
    }
    
    return transaction;
    }

    addTransactionToPendingTransaction(transaction) {
    this.pendingTransaction.push(transaction);

    console.log(`>>> Transaction added to pending`);

    return this.getLatestBlock().index + 1;
    }


        //Method hashBlock
        hashBlock(prevBlockHash, currentBlockData, nonce) {
        const data = prevBlockHash + JSON.stringify(currentBlockData) + nonce;
        const hash = sha256(data);
        return hash;
        }

    //method proofOfWork
    proofOfWork(prevBlockHash, currentBlockData) {
        let nonce = 0;
        let hash = this.hashBlock(prevBlockHash,    currentBlockData, nonce);

    while (hash.substring(0, 2) !== '00') {
        nonce++;
        hash = this.hashBlock(prevBlockHash,    currentBlockData, nonce);
        };

        return nonce;
    }   
}

module.exports = Blockchain;

