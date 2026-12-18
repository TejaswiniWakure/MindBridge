const fs = require('fs');
const file = 'src/pages/user/MyPlan.jsx';
let content = fs.readFileSync(file, 'utf8');

// Fix primaryFocus -> primaryDomain
content = content.replace(/plan\.primaryFocus/g, "(plan.primaryDomain || '')");

// Fix supportingAreas -> secondaryDomains
content = content.replace(/plan\.supportingAreas/g, "(plan.secondaryDomains || [])");

fs.writeFileSync(file, content);
