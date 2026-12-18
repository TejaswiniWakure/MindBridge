const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const csv = require('csv-parser');
require('dotenv').config();

const Assessment = require('../models/Assessment');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindwell';

async function seedAssessments() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB Connected for Seeding');

    const results = [];
    const csvFilePath = path.join(__dirname, '../server/datasets/assessments/mindwell_assessments.csv');

    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (data) => {
        let parsedQuestions = [];
        let parsedScoringRules = [];
        
        try {
          if (data.questions) parsedQuestions = JSON.parse(data.questions);
          if (data.scoringRules) parsedScoringRules = JSON.parse(data.scoringRules);
        } catch (e) {
          console.error(`Error parsing JSON for ${data.assessmentId}:`, e);
        }

        if (data.assessmentId && data.name) {
          results.push({
            assessmentId: data.assessmentId,
            name: data.name,
            description: data.description,
            type: data.type,
            instructions: data.instructions,
            timeEstimate: data.timeEstimate,
            maxScore: parseInt(data.maxScore, 10) || 0,
            questions: parsedQuestions,
            scoringRules: parsedScoringRules
          });
        }
      })
      .on('end', async () => {
        console.log(`Parsed ${results.length} valid assessments from CSV.`);
        
        await Assessment.deleteMany({});
        await Assessment.insertMany(results);
        console.log('Assessments successfully seeded to MongoDB!');
        
        mongoose.connection.close();
      });

  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
}

seedAssessments();
