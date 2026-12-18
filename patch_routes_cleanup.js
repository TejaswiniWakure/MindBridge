const fs = require('fs');

// Patch App.jsx
let appCode = fs.readFileSync('src/App.jsx', 'utf8');
appCode = appCode.replace(/import \{ Goals \} from '\.\/pages\/user\/Goals';\n/g, '');
appCode = appCode.replace(/import \{ Insights \} from '\.\/pages\/user\/Insights';\n/g, '');
appCode = appCode.replace(/import \{ Journey \} from '\.\/pages\/user\/Journey';\n/g, '');
appCode = appCode.replace(/<Route path="goals" element={<Goals \/>} \/>\n/g, '');
appCode = appCode.replace(/<Route path="insights" element={<Insights \/>} \/>\n/g, '');
appCode = appCode.replace(/<Route path="journey" element={<Journey \/>} \/>\n/g, '');
appCode = appCode.replace(/[ \t]*<Route path="goals".*\n/g, '');
appCode = appCode.replace(/[ \t]*<Route path="insights".*\n/g, '');
appCode = appCode.replace(/[ \t]*<Route path="journey".*\n/g, '');
fs.writeFileSync('src/App.jsx', appCode);

// Patch UserLayout.jsx
let layoutCode = fs.readFileSync('src/layouts/UserLayout.jsx', 'utf8');
layoutCode = layoutCode.replace(/[ \t]*\{ name: 'Goals', path: '\/app\/goals'.*\n/g, '');
layoutCode = layoutCode.replace(/[ \t]*\{ name: 'Insights', path: '\/app\/insights'.*\n/g, '');
layoutCode = layoutCode.replace(/[ \t]*\{ name: 'Journey & Milestones', path: '\/app\/journey'.*\n/g, '');
fs.writeFileSync('src/layouts/UserLayout.jsx', layoutCode);
