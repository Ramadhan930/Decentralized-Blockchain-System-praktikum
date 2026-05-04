const Blockchain = require('../src/blockchain');

function mine(blockchain) {
    console.log(`>>> Mining..................`);
    const latestBlock = blockchain.getLatestBlock();
    const prevBlockHash = latestBlock.hash;
    const currentBlockData = {
        transactions: blockchain.pendingTransaction,
        index: latestBlock.index + 1
    }
    const nonce = blockchain.proofOfWork(prevBlockHash, currentBlockData);
    const hash = blockchain.hashBlock(prevBlockHash, currentBlockData, nonce);
    //reward for mining
    blockchain.makeNewTransaction(1, '00000', 'miningNode');
    console.log(`>>> Create new block: \n`, blockchain.createNewBlock(nonce, prevBlockHash, hash));
}

const bitcoin = new Blockchain();
console.log(`>>> Create new Blockchain:/n`, bitcoin);

bitcoin.makeNewTransaction(120, 'IPUNG', 'ARIF');
mine (bitcoin);
bitcoin.makeNewTransaction('1120', 'IPUNG', 'WICAK');
bitcoin.makeNewTransaction(300, 'IMAM', 'AGUS');
bitcoin.makeNewTransaction(2700, 'SLAMET', 'IMAM');
mine (bitcoin);
    console.log('>>> Current Blockchain Data: /n', bitcoin);

