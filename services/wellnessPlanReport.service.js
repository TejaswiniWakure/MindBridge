const PDFDocument = require('pdfkit');

exports.generatePDF = (plan, user, res) => {
  const doc = new PDFDocument({ margin: 50 });
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="Mindwell_Wellness_Plan_${new Date().toISOString().split('T')[0]}.pdf"`);
  
  doc.pipe(res);
  
  // Header
  doc.fontSize(24).font('Helvetica-Bold').text('MINDWELL', { align: 'center' });
  doc.fontSize(14).font('Helvetica').text('Personalized Wellness Plan', { align: 'center' });
  doc.moveDown(2);
  
  // User & Metadata
  doc.fontSize(12).font('Helvetica-Bold').text('User: ', { continued: true }).font('Helvetica').text(user.name);
  doc.font('Helvetica-Bold').text('Plan Duration: ', { continued: true }).font('Helvetica').text(`${plan.duration} Days`);
  doc.font('Helvetica-Bold').text('Plan Status: ', { continued: true }).font('Helvetica').text(plan.status);
  doc.font('Helvetica-Bold').text('Primary Wellness Area: ', { continued: true }).font('Helvetica').text(plan.primaryDomain);
  doc.font('Helvetica-Bold').text('Secondary Areas: ', { continued: true }).font('Helvetica').text(plan.secondaryDomains.join(', ') || 'None');
  
  doc.moveDown(1);
  if (plan.startDate) {
    doc.font('Helvetica-Bold').text('Plan Start: ', { continued: true }).font('Helvetica').text(new Date(plan.startDate).toDateString());
  }
  doc.moveDown(2);
  
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(1);
  
  // Explanation
  doc.fontSize(16).font('Helvetica-Bold').text('PERSONALIZED PLAN SUMMARY');
  doc.fontSize(10).font('Helvetica').text(`This clinical path was strictly generated based on your assessment results. The primary focus is ${plan.primaryDomain}.`);
  doc.moveDown(2);
  
  // Phases
  doc.fontSize(16).font('Helvetica-Bold').text('PLAN PHASES');
  doc.moveDown(0.5);
  plan.phases.forEach(phase => {
    doc.fontSize(12).font('Helvetica-Bold').text(phase.title);
    doc.fontSize(10).font('Helvetica').text(`Days ${phase.startDay} - ${phase.endDay}`);
    doc.moveDown(1);
  });
  
  doc.addPage();
  
  // Daily Items
  doc.fontSize(16).font('Helvetica-Bold').text('DAILY SCHEDULE');
  doc.moveDown(1);
  
  for (let day = 1; day <= plan.duration; day++) {
    const tasks = plan.phases.flatMap(p => p.items).filter(i => i.day === day);
    if (tasks.length === 0) continue;
    
    doc.fontSize(14).font('Helvetica-Bold').text(`Day ${day}`);
    doc.moveDown(0.5);
    
    tasks.forEach(t => {
      doc.fontSize(11).font('Helvetica-Bold').text(`• ${t.title}`);
      doc.fontSize(10).font('Helvetica').text(`Type: ${t.type} | Duration: ${t.duration || 'N/A'}`);
      doc.fontSize(10).font('Helvetica-Oblique').text(`${t.purpose || ''}`);
      doc.moveDown(0.5);
    });
    
    doc.moveDown(1);
    
    // Add page break if getting near the bottom
    if (doc.y > 700) {
      doc.addPage();
    }
  }
  
  doc.addPage();
  doc.fontSize(12).font('Helvetica-Bold').text('DISCLAIMER');
  doc.fontSize(10).font('Helvetica').text('This plan is a personalized wellness support plan. Assessment screening results are not a clinical diagnosis. Please consult a professional for medical advice.');
  
  doc.end();
};
