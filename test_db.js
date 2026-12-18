const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/mindwell', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    const user = await User.findOne({ email: 'saksh@gmail.com' });
    console.log("USER EXISTS:", !!user);
    if (user) console.log("ROLE:", user.role, "CREATED:", user.createdAt);
    process.exit(0);
  });
