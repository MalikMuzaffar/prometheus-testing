import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import register, {  updateSystemMetrics} from './metrics.js';
import User from './userModel.js';

const app = express();
app.use(bodyParser.json());

// Connect to MongoDB
//import mongoose from 'mongoose';

const mongoUri = 'mongodb+srv://muzaffaribrar182_db_user:muzaffaribrar123@cluster3.qbq7cs9.mongodb.net/subscriptiondb';

mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));


// Metrics endpoint
app.get('/metrics', async (req, res) => {
    console.log("In metrics");
  try {
    updateSystemMetrics(); // update CPU & memory before scrape
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics()); // now Prometheus will see updated values
  } catch (err) {
    res.status(500).send('Error collecting metrics');
  }
});

// Subscription API
app.post('/subscribe', async (req, res) => {
  const { name, email, plan } = req.body;

  if (!name || !email || !plan) {
    return res.status(400).json({ message: 'Name, email, and plan are required' });
  }

  try {
    // 1. Register user
    const newUser = new User({ name, email, plan });
    await newUser.save();
    res.status(201).json({ message: 'User subscribed successfully', user: newUser });
  } catch (err) {
    if (err.code === 11000) {
      res.status(400).json({ message: 'Email already exists' });
    } else {
      res.status(500).json({ message: 'Internal server error', error: err.message });
    }
  }
});

app.listen(9000, () => console.log('Server running on port 9000'));
