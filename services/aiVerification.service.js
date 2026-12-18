const TherapistDocument = require('../models/TherapistDocument');
const TherapistProfile = require('../models/TherapistProfile');

/**
 * Simulates AI Document Extraction and Verification.
 * In production, this would call an LLM vision API (e.g., OpenAI GPT-4 Vision, Google Document AI).
 */
exports.runAIDocumentCheck = async (documentId, therapistId) => {
  const doc = await TherapistDocument.findById(documentId);
  if (!doc) throw new Error('Document not found');
  
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Simulated Extraction Payload
  const simulatedExtraction = {
    name: "Dr. Simulated Name",
    credential: "State Medical Board License",
    dates: "Valid until 2028",
    documentTypeMatched: true,
    confidenceScore: 0.92,
    inconsistenciesFound: []
  };
  
  // Update Document Status
  doc.aiCheckStatus = 'PASSED';
  doc.aiExtractionData = simulatedExtraction;
  await doc.save();
  
  // Update Therapist Workflow State
  const profile = await TherapistProfile.findOne({ user: therapistId });
  if (profile && profile.verificationStatus === 'AI_DOCUMENT_CHECK') {
    profile.verificationStatus = 'ADMIN_REVIEW'; // Move to Admin Review Queue
    await profile.save();
  }
  
  return doc;
};
