/**
 * Assessment Scoring Service
 * Uses specific clinical scoring criteria for each assessment type.
 */

exports.scoreAssessment = (assessmentDef, responses) => {
  let totalScore = 0;
  responses.forEach(response => {
    // Supplementary questions do NOT alter the official validated score.
    if (response.questionType === 'validated_core' || !response.questionType) {
      totalScore += (response.scoreValue || response.score || 0);
    }
  });
  return totalScore;
};

exports.evaluateRisk = (assessmentDef, totalScore, responses) => {
  const id = assessmentDef.assessmentId;
  let riskLevel = 'low';
  let severity = 'Minimal';

  if (id === 'PHQ-9') {
    if (totalScore >= 20) { severity = 'Severe'; riskLevel = 'high'; }
    else if (totalScore >= 15) { severity = 'Moderately Severe'; riskLevel = 'high'; }
    else if (totalScore >= 10) { severity = 'Moderate'; riskLevel = 'moderate'; }
    else if (totalScore >= 5) { severity = 'Mild'; riskLevel = 'low'; }
  } 
  else if (id === 'GAD-7') {
    if (totalScore >= 15) { severity = 'Severe'; riskLevel = 'high'; }
    else if (totalScore >= 10) { severity = 'Moderate'; riskLevel = 'moderate'; }
    else if (totalScore >= 5) { severity = 'Mild'; riskLevel = 'low'; }
  }
  else if (id === 'PSS-10') {
    if (totalScore >= 27) { severity = 'High Stress'; riskLevel = 'high'; }
    else if (totalScore >= 14) { severity = 'Moderate Stress'; riskLevel = 'moderate'; }
    else { severity = 'Low Stress'; riskLevel = 'low'; }
  }
  else if (id === 'ISI') {
    if (totalScore >= 22) { severity = 'Severe Clinical Insomnia'; riskLevel = 'high'; }
    else if (totalScore >= 15) { severity = 'Moderate Clinical Insomnia'; riskLevel = 'moderate'; }
    else if (totalScore >= 8) { severity = 'Subthreshold Insomnia'; riskLevel = 'low'; }
    else { severity = 'No Clinically Significant Insomnia'; riskLevel = 'low'; }
  }
  else if (id === 'WHO-5') {
    // WHO-5 scores are 0-25. Lower score = worse wellbeing.
    if (totalScore <= 13) { severity = 'Poor Wellbeing'; riskLevel = 'high'; }
    else { severity = 'Good Wellbeing'; riskLevel = 'low'; }
  }
  else {
    // Fallback generic scoring for unknown assessments
    const percentage = assessmentDef.maxScore > 0 ? (totalScore / assessmentDef.maxScore) : 0;
    if (percentage >= 0.7) { riskLevel = 'high'; severity = 'High'; }
    else if (percentage >= 0.4) { riskLevel = 'moderate'; severity = 'Moderate'; }
  }

  return { riskLevel, severity };
};
