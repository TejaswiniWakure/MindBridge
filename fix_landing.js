const fs = require('fs');
let code = fs.readFileSync('src/pages/public/Landing.jsx', 'utf8');
code = code.replace(/See How It Works<\/a>\n            <Link to="\/signup".*\n.*\n            <\/Link>\n            <\/a>/, 
`See How It Works
            </a>
            <Link to="/signup" className="inline-flex items-center gap-2 bg-[#202020] text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-[#333333] transition-all shadow-md ml-4">
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>`);
fs.writeFileSync('src/pages/public/Landing.jsx', code);
