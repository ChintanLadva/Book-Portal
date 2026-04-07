const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/book-portal').then(async () => {
    const db = mongoose.connection.db;
    const col = db.collection('plans');

    // Drop all bad data and re-insert clean
    await col.deleteMany({});
    console.log('Cleared all plans');

    await col.insertMany([
        {
            planId: '1-month',
            title: 'Bronze',
            price: 199,
            duration: '1 Month',
            durationInMonths: 1,
            description: 'Perfect for casual readers who want a taste of premium.',
            features: ['Unlimited Book Downloads', 'Ad-free reading experience', 'Early access to new releases', 'Standard customer support', 'Bookmark & highlights sync'],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            planId: '6-months',
            title: 'Silver',
            price: 499,
            duration: '6 Months',
            durationInMonths: 6,
            description: 'Our most popular plan. Save more, read more.',
            features: ['Everything in 1 Month plan', 'Exclusive premium badges', 'Priority customer support', 'Offline reading mode', 'Access to audiobooks'],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            planId: '12-months',
            title: 'Gold',
            price: 999,
            duration: '12 Months',
            durationInMonths: 12,
            description: 'For the ultimate bookworm. Maximum savings.',
            features: ['Everything in 6 Months plan', 'VIP early access to physical events', 'Free monthly physical book delivery', '1-on-1 author meetups', 'Custom user profile themes'],
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ]);

    console.log('Inserted 3 clean plans');

    const all = await col.find({}).sort({ price: 1 }).toArray();
    all.forEach(p => console.log(p.title + ' | Rs' + p.price + ' | ' + p.planId));

    process.exit(0);
});
