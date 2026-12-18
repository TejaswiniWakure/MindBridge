const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Resource = require('./models/Resource');

dotenv.config();

const resources = [
  // MOOD
  { title: "The 3 Good Things Reflection", type: "JOURNAL", domains: ["mood", "general_wellbeing"], duration: "5 minutes", tags: ["reflection", "gratitude"] },
  { title: "Morning Light Exposure", type: "ACTIVITY", domains: ["mood", "sleep", "energy"], duration: "10 minutes", tags: ["routine", "sunlight"] },
  { title: "Emotional Check-in Audio", type: "AUDIO", domains: ["mood", "emotional-awareness"], duration: "7 minutes", tags: ["awareness"] },
  
  // ANXIETY
  { title: "5-4-3-2-1 Grounding Technique", type: "ACTIVITY", domains: ["anxiety", "stress"], duration: "5 minutes", tags: ["grounding", "senses"] },
  { title: "Box Breathing Audio Guide", type: "AUDIO", domains: ["anxiety", "stress"], duration: "3 minutes", tags: ["breathing", "relaxation"] },
  { title: "Worry Postponement Protocol", type: "READ", domains: ["anxiety"], duration: "10 minutes", tags: ["cognitive", "routine"] },
  
  // STRESS
  { title: "The 5-Minute Reset", type: "ACTIVITY", domains: ["stress", "anxiety"], duration: "5 minutes", tags: ["reset", "overwhelm"] },
  { title: "Progressive Muscle Relaxation", type: "AUDIO", domains: ["stress", "sleep", "anxiety"], duration: "15 minutes", tags: ["relaxation", "body"] },
  { title: "Identifying Pressure Points", type: "JOURNAL", domains: ["stress"], duration: "10 minutes", tags: ["reflection"] },
  
  // SLEEP
  { title: "Digital Sunset Routine", type: "ACTIVITY", domains: ["sleep", "stress"], duration: "15 minutes", tags: ["wind-down", "routine"] },
  { title: "Sleep Wind-Down Visualization", type: "AUDIO", domains: ["sleep"], duration: "20 minutes", tags: ["relaxation", "night-routine"] },
  { title: "Next-Day Brain Dump", type: "JOURNAL", domains: ["sleep", "anxiety"], duration: "5 minutes", tags: ["preparation", "overwhelm"] }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
    
    await Resource.deleteMany({});
    console.log('Cleared existing resources');
    
    await Resource.insertMany(resources);
    console.log('Added ' + resources.length + ' resources to the library.');
    
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seed();
