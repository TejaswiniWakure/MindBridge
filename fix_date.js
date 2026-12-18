const fs = require('fs');
let code = fs.readFileSync('src/pages/user/Onboarding.jsx', 'utf8');

// Replace standard date input with DatePicker
code = code.replace(/<input\s+type="date"[^>]*onChange=\{\(e\) => setProfile\(\{...profile, dob: e\.target\.value\}\)\}[^>]*\/>/g,
`<DatePicker
                  selected={profile.dob ? new Date(profile.dob) : null}
                  onChange={(date) => setProfile({...profile, dob: date ? date.toISOString().split('T')[0] : ''})}
                  showYearDropdown
                  scrollableYearDropdown
                  yearDropdownItemNumber={100}
                  maxDate={new Date()}
                  placeholderText="Select Date of Birth"
                  className="w-full bg-[#F6F6F4] border border-[#DCDCDC] text-[#181818] px-4 py-3 rounded-2xl focus:outline-none focus:border-[#202020] focus:ring-1 focus:ring-[#202020] transition-all"
                  dateFormat="dd/MM/yyyy"
                />`);

// Also we need to inject the CSS for the datepicker
if (!code.includes('.react-datepicker-wrapper')) {
  code = code.replace(/<\/div>\n\s*<\/div>\n\s*\);\n};/g, 
  `  {/* Global CSS for DatePicker customization to fit the theme */}
      <style>{\`
        .react-datepicker-wrapper { width: 100%; }
        .react-datepicker { font-family: inherit; border: 1px solid #DCDCDC; border-radius: 1rem; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1); }
        .react-datepicker__header { background-color: #F6F6F4; border-bottom: 1px solid #EEEEEC; border-top-left-radius: 1rem !important; border-top-right-radius: 1rem !important; }
        .react-datepicker__current-month, .react-datepicker-time__header, .react-datepicker-year-header { color: #181818; }
        .react-datepicker__day-name, .react-datepicker__day, .react-datepicker__time-name { color: #555555; }
        .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected { background-color: #202020; color: white; }
      \`}</style>
    </div>
  </div>
  );
};`);
}

fs.writeFileSync('src/pages/user/Onboarding.jsx', code);
