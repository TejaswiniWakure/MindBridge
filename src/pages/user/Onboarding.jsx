import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { onboardingAPI } from '../../api/endpoints';
import { ArrowRight, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { useToast } from '../../components/ui/Toast';

const FOCUS_AREAS = [
  'Stress', 'Sleep', 'Mood', 'Anxiety', 'Focus', 'Relationships', 'Confidence'
];

const DISCOVERY_QUESTIONS = [
  {
    id: 'q1',
    text: "Over the past few weeks, how would you describe your overall energy levels?",
    options: ["High and steady", "Variable", "Often feeling tired", "Completely drained"]
  },
  {
    id: 'q2',
    text: "Have you been experiencing any of the following? (Select all that apply)",
    multiple: true,
    options: ["Feeling low", "Easily worried", "Irritable", "Lack of motivation", "None of these"]
  },
  {
    id: 'q3',
    text: "How often have you felt overwhelmed or stressed lately?",
    options: ["Rarely", "Sometimes", "Often", "Almost every day"]
  },
  {
    id: 'q4',
    text: "How has your sleep been?",
    options: ["Restful and consistent", "Occasionally restless", "Often difficult to fall/stay asleep", "Very poor"]
  },
  {
    id: 'q5',
    text: "How much do racing thoughts or worries interfere with your daily life?",
    options: ["Not at all", "A little bit", "A moderate amount", "A great deal"]
  },
  {
    id: 'q6',
    text: "Have you noticed any noticeable changes in your appetite or weight recently?",
    options: ["No changes", "Minor changes", "Yes, noticeable changes"]
  },
  {
    id: 'q7',
    text: "In times of distress, do you feel you have a reliable support system?",
    options: ["Yes, very reliable", "Somewhat", "Not really", "No support system"]
  }
];

export const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [profile, setProfile] = useState({
    preferredName: '',
    dateOfBirth: '',
    mobileNumber: '',
    gender: ''
  });

  const [goals, setGoals] = useState([]);
  
  const [dStep, setDStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const { data } = await onboardingAPI.getStatus();
      const stat = data.data;
      if (stat.onboardingCompleted) {
        navigate('/app/dashboard');
        return;
      }
      if (!stat.profileCompleted) setStep(1);
      else if (!stat.discoveryCompleted) setStep(2);
      else setStep(4); 
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getAgeFromDOB = (dobStr) => {
    if (!dobStr) return null;
    const dob = new Date(dobStr);
    if (isNaN(dob.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age;
  };

  const getMaxDobStr = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 10);
    return d.toISOString().split('T')[0];
  };

  const handleNextProfile = async () => {
    if (!profile.preferredName || !profile.dateOfBirth || !profile.mobileNumber) {
      return addToast('Please fill all required fields.', 'error');
    }
    const age = getAgeFromDOB(profile.dateOfBirth);
    if (age === null || age < 10) {
      return addToast('Mindwell is available for ages 10 and above.', 'error');
    }
    setSaving(true);
    try {
      await onboardingAPI.updateProfile(profile);
      setStep(2);
    } catch (err) {
      addToast(err?.response?.data?.message || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleNextGoals = async () => {
    if (goals.length === 0) return addToast('Please select at least one focus area.', 'error');
    setSaving(true);
    try {
      const formattedAnswers = [{ questionId: 'goals', response: goals, responseValue: 1 }];
      await onboardingAPI.updateDiscovery({ answers: formattedAnswers, partial: true });
      setStep(3);
    } catch (err) {
      addToast('Failed to save goals.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDiscoveryNext = async () => {
    const currentQ = DISCOVERY_QUESTIONS[dStep];
    const answer = answers[currentQ.id];
    
    if (!answer || (Array.isArray(answer) && answer.length === 0)) {
       return addToast('Please provide an answer to continue.', 'warning');
    }

    if (dStep < DISCOVERY_QUESTIONS.length - 1) {
       setDStep(d => d + 1);
    } else {
       setSaving(true);
       try {
          const formattedAnswers = Object.keys(answers).map(qId => ({
             questionId: qId,
             response: answers[qId],
             responseValue: 1
          }));
          await onboardingAPI.updateDiscovery({ answers: formattedAnswers, isComplete: true });
          await onboardingAPI.complete();
          setStep(4);
       } catch (err) {
          addToast('Failed to submit discovery.', 'error');
       } finally {
          setSaving(false);
       }
    }
  };

  const handleComplete = () => {
    navigate('/app/assessments');
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#0F172A]"/></div>;

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 font-sans animate-in fade-in duration-500">
      
      {/* LEFT PANEL */}
      <div className="w-full lg:w-1/3 bg-[#0F172A] text-white p-8 rounded-3xl flex flex-col justify-center shadow-lg relative overflow-hidden h-48 lg:h-auto shrink-0">
        <div className="relative z-10 space-y-4">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            {step === 1 && "Let's personalize your experience."}
            {step === 2 && "What brings you to Mindwell?"}
            {step === 3 && "Help us understand you better."}
            {step === 4 && "You're all set for assessment."}
          </h2>
          <p className="text-gray-400 text-sm font-medium">Step {step} of 4</p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-8rem)]">
        
        {step === 1 && (
          <div className="max-w-lg mx-auto space-y-5">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile Details</h1>
            
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Preferred Name</label>
              <input type="text" value={profile.preferredName} onChange={e => setProfile({...profile, preferredName: e.target.value})} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-gray-900" placeholder="e.g. Alex" />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Date of Birth</label>
              <input type="date" max={getMaxDobStr()} value={profile.dateOfBirth} onChange={e => setProfile({...profile, dateOfBirth: e.target.value})} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-gray-900" />
              <p className="text-[11px] text-gray-400 mt-1">Available for ages 10 and above.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Mobile Number</label>
              <input type="tel" value={profile.mobileNumber} onChange={e => setProfile({...profile, mobileNumber: e.target.value})} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-gray-900" placeholder="+1 (555) 000-0000" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Gender (Optional)</label>
              <select value={profile.gender} onChange={e => setProfile({...profile, gender: e.target.value})} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-gray-900">
                <option value="">Select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div className="pt-6">
              <button onClick={handleNextProfile} disabled={saving} className="w-full bg-[#0F172A] text-white py-3.5 rounded-xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2 shadow-sm shadow-[#0F172A]/20">
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Next Step <ArrowRight size={18} /></>}
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="max-w-lg mx-auto space-y-6">
             <button onClick={() => setStep(1)} className="text-gray-500 hover:text-gray-900 flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-4 transition-colors"><ArrowLeft size={16}/> Back</button>
             <h1 className="text-2xl font-bold text-gray-900">Your Focus Areas</h1>
             <p className="text-gray-600 text-sm font-medium mb-6">What would you like to focus on? (Select all that apply)</p>

             <div className="grid grid-cols-2 gap-3">
                {FOCUS_AREAS.map(area => {
                   const isSelected = goals.includes(area);
                   return (
                     <button key={area} onClick={() => {
                        setGoals(isSelected ? goals.filter(a => a !== area) : [...goals, area]);
                     }} className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm font-medium ${isSelected ? 'border-[#0F172A] bg-blue-50 text-[#0F172A]' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'}`}>
                        {area}
                     </button>
                   );
                })}
             </div>

             <div className="pt-6">
              <button onClick={handleNextGoals} disabled={saving} className="w-full bg-[#0F172A] text-white py-3.5 rounded-xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2 shadow-sm shadow-[#0F172A]/20">
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Continue <ArrowRight size={18} /></>}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="max-w-lg mx-auto space-y-6">
             <div className="flex justify-between items-center mb-4">
                 <button onClick={() => dStep > 0 ? setDStep(d => d - 1) : setStep(2)} className="text-gray-500 hover:text-gray-900 flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors"><ArrowLeft size={16}/> Back</button>
                 <span className="text-xs font-bold text-[#0F172A] bg-blue-50 px-3 py-1 rounded-full">Q {dStep + 1} / {DISCOVERY_QUESTIONS.length}</span>
             </div>
             
             <h1 className="text-xl md:text-2xl font-bold text-gray-900 leading-snug">{DISCOVERY_QUESTIONS[dStep].text}</h1>

             <div className="space-y-3">
                {DISCOVERY_QUESTIONS[dStep].options.map(opt => {
                   const qId = DISCOVERY_QUESTIONS[dStep].id;
                   const isMulti = DISCOVERY_QUESTIONS[dStep].multiple;
                   const currentAns = answers[qId] || (isMulti ? [] : '');
                   const isSelected = isMulti ? currentAns.includes(opt) : currentAns === opt;

                   return (
                     <button key={opt} onClick={() => {
                        if (isMulti) {
                           let updated = isSelected ? currentAns.filter(a => a !== opt) : [...currentAns, opt];
                           if (opt === 'None of these') updated = ['None of these'];
                           else if (updated.includes('None of these')) updated = updated.filter(a => a !== 'None of these');
                           setAnswers({...answers, [qId]: updated});
                        } else {
                           setAnswers({...answers, [qId]: opt});
                        }
                     }} className={`w-full text-left px-5 py-3.5 rounded-xl border transition-all text-sm font-medium ${isSelected ? 'border-blue-600 bg-[#0F172A] text-white' : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50'}`}>
                        {opt}
                     </button>
                   );
                })}
             </div>

             <div className="pt-6">
              <button onClick={handleDiscoveryNext} disabled={saving} className="w-full bg-[#0F172A] text-white py-3.5 rounded-xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2 shadow-sm shadow-[#0F172A]/20">
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{dStep === DISCOVERY_QUESTIONS.length - 1 ? 'Submit' : 'Next Question'} <ArrowRight size={18} /></>}
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="max-w-lg mx-auto text-center py-16">
             <div className="w-20 h-20 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Check size={40} />
             </div>
             <h1 className="text-2xl font-bold text-gray-900 mb-3">Discovery Complete</h1>
             <p className="text-gray-500 mb-8 font-medium leading-relaxed">Based on your answers, we have generated your required clinical assessments to evaluate your exact baseline.</p>
             <button onClick={handleComplete} className="w-full bg-[#0F172A] text-white py-3.5 rounded-xl font-bold hover:bg-black transition-all shadow-sm shadow-[#0F172A]/20">
                Continue to Assessments
             </button>
          </div>
        )}

      </div>
    </div>
  );
};
