const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/book-portal')
    .then(async () => {
        console.log('Connected to MongoDB');
        const db = mongoose.connection;
        
        const counterAgg = await db.collection('store_order').aggregate([
            { $group: { _id: null, maxOrderNumber: { $max: '$orderNumber' } } }
        ]).toArray();
        
        let maxNum = 999;
        if (counterAgg && counterAgg.length > 0 && counterAgg[0].maxOrderNumber) {
            maxNum = counterAgg[0].maxOrderNumber;
        }
        
        console.log('Max order number found in store_order:', maxNum);
        
        // If the max order number is less than 999, we still want to start at 999 
        // so the next order is 1000.
        const nextSeq = Math.max(999, maxNum);
        
        await db.collection('counters').updateOne(
            { _id: 'orderNumber' },
            { $set: { seq: nextSeq } },
            { upsert: true }
        );
        
        console.log('Counter updated to', nextSeq);
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
