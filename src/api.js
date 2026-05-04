const express = require('express'); 
const app = express();
app.use(express.json());

const { v4: uuidv4 } = require('uuid');
const nodeAddr = uuidv4().split('-').join(''); 

const reqPromise = require('request-promise');

const port = process.argv[2];
const nodeUrl = process.argv[3];

const Blockchain = require('../src/blockchain');
const bitcoin = new Blockchain();
bitcoin.nodeUrl = nodeUrl;

app.get('/blockchain', function (req, res) {
    res.send(bitcoin);
});

app.post('/transaction', function (req, res) {
    const transaction = req.body;
    const blockIndex = bitcoin.addTransactionToPendingTransaction(transaction);

    res.json({
        message: `Transaction will be added in block ${blockIndex}`
    });
});

app.post('/transaction/broadcast', function (req, res) {
    const transaction = bitcoin.makeNewTransaction(
        req.body.amount,
        req.body.sender,
        req.body.recipient
    );

    bitcoin.addTransactionToPendingTransaction(transaction);

    const requestPromises = [];
    bitcoin.networkNodes.forEach(networkNode => {
        const requestOptions = {
            uri: networkNode + '/transaction',
            method: 'POST',
            body: transaction,
            json: true
        };
        requestPromises.push(reqPromise(requestOptions));
    });

    // PERBAIKAN: Pastikan menggunakan requestPromises (pakai 'Promises')
    Promise.all(requestPromises).then(data => {
        res.json({
            message: 'Transaction created and broadcasting successfully'
        });
    });
});

app.get('/mine', function (req, res) {
    const latestBlock = bitcoin.getLatestBlock();
    const prevBlockHash = latestBlock.hash;
    const currentBlockData = {
        transactions: bitcoin.pendingTransaction,
        index: latestBlock.index + 1
    };
    
    const nonce = bitcoin.proofOfWork(prevBlockHash, currentBlockData);
    const blockhash = bitcoin.hashBlock(prevBlockHash, currentBlockData, nonce);
    
    const newBlock = bitcoin.createNewBlock(nonce, prevBlockHash, blockhash);

    const requests = [];
    bitcoin.networkNodes.forEach(networkNode => {
        const requestOptions = {
            uri: networkNode + '/add-block',
            method: 'POST',
            body: { newBlock: newBlock },
            json: true
        };

        requests.push(reqPromise(requestOptions));
    });

    // ... (kode mining di atas tetap sama)
    Promise.all(requests)
    .then(data => {
        const requestOptions = {
            // PERBAIKAN: Gunakan bitcoin.nodeUrl agar lebih stabil
            uri: bitcoin.nodeUrl + '/transaction/broadcast', 
            method: 'POST',
            body: {
                amount: 1,
                sender: '00000',
                recipient: nodeAddr
            },
            json: true
        };

        return reqPromise(requestOptions);
    })
// ... (lanjutan .then res.json)
        .then(data => {
            res.json({
                message: 'New Block mined and broadcast successfully',
                newBlock: newBlock
            });
        })
});

app.post('/add-block', function(req, res) {
    const newBlock = req.body.newBlock;
    const latestBlock = bitcoin.getLatestBlock();
    
    // Validasi hash dan index blok baru
    const hashMatches = latestBlock.hash === newBlock.previousHash;
    const indexMatches = latestBlock.index + 1 === newBlock.index;

    if (hashMatches && indexMatches) {
        bitcoin.chain.push(newBlock);
        bitcoin.pendingTransaction = []; // Kosongkan transaksi tertunda
        res.json({ message: 'New block accepted and added', newBlock: newBlock });
    } else {
        res.json({ message: 'New block rejected', newBlock: newBlock });
    }
});

// Port diambil dari argumen terminal


app.listen(port, function() {
    console.log(`> listening on port ${port}...`);
});

//tambahan end point register-node
app.post('/register-node', function(req, res) {
    const nodeUrl = req.body.nodeUrl;
    
    // PERBAIKAN: Bandingkan dengan nodeUrl (parameter), bukan bitcoin.nodeUrl (diri sendiri)
    const nodeNotAlreadyPresent = bitcoin.networkNodes.indexOf(nodeUrl) == -1;
    const notCurrentNode = bitcoin.nodeUrl !== nodeUrl;

    if (nodeNotAlreadyPresent && notCurrentNode) {
        bitcoin.networkNodes.push(nodeUrl);
        res.json({ message: 'A node registers successfully!' });
    } else {
        res.json({ message: 'This node cannot register!' });
    }
});

// PERBAIKAN: Gunakan nama standar /register-bulk-nodes agar sinkron dengan broadcast
app.post('/register-bulk-nodes', function(req, res) {
    const networkNodes = req.body.networkNodes;
    
    networkNodes.forEach((nodeUrl) => {
        const nodeNotAlreadyPresent = bitcoin.networkNodes.indexOf(nodeUrl) == -1;
        const notCurrentNode = bitcoin.nodeUrl !== nodeUrl;
        if (nodeNotAlreadyPresent && notCurrentNode) {
            bitcoin.networkNodes.push(nodeUrl);
        }
    });
    
    res.json({ message: 'Registering bulk successfully!' });
});

// Update pemanggilan di broadcast
// Endpoint untuk mendaftar dan menyiarkan node ke seluruh jaringan
app.post('/register-and-broadcast-node', function(req, res) {
    const nodeUrl = req.body.nodeUrl;

    // Tambahkan ke jaringan node ini sendiri jika belum ada
    if (bitcoin.networkNodes.indexOf(nodeUrl) == -1) {
        bitcoin.networkNodes.push(nodeUrl);
    } 

    const registerNodesPromises = []; // Gunakan nama variabel yang jelas

    // Siarkan ke semua node yang sudah terdaftar di jaringan ini
    bitcoin.networkNodes.forEach(networkNode => {
        const requestOptions = {
            uri: networkNode + '/register-node',
            method: 'POST',
            body: { nodeUrl: nodeUrl },
            json: true
        };

        registerNodesPromises.push(reqPromise(requestOptions));
    });

    // Jalankan semua permintaan pendaftaran secara paralel
    Promise.all(registerNodesPromises)
        .then(data => {
            const bulkRegisterOptions = {
                uri: nodeUrl + '/register-bulk-nodes',
                method: 'POST',
                body: {
                    networkNodes: [...bitcoin.networkNodes, bitcoin.nodeUrl]
                },
                json: true
            };

            return reqPromise(bulkRegisterOptions);
        })
        .then(data => {
            res.json({ message: 'Register and broadcast successfully!' });
        })
        .catch(err => {
            res.json({ error: 'Broadcast failed', details: err.message });
        });
});
