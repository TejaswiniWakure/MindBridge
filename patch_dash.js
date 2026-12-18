const fs = require('fs');
const file = 'src/pages/user/Dashboard.jsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  `const { data } = await API.get('/personalization/current');
      setPersonalization(data.personalization || data);`,
  `const { data } = await API.get('/personalization/current');
      const p = data.personalization || data;
      if (!p || !p.primaryDomain) throw new Error("Invalid format");
      setPersonalization(p);`
);

fs.writeFileSync(file, content);
