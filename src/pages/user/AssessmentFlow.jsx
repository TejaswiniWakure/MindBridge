import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assessmentAPI } from '../../api/endpoints';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';

export const AssessmentFlow = () => {
  const { id: attemptId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { user } = useAuth();

  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAttempt();
  }, [attemptId]);

  const loadAttempt = async () => {
    try {
      const { data } = await assessmentAPI.getAttempt(attemptId);
      setAttempt(data.attempt);
      setQuestions(data.questions);
      
      const loadedResponses = {};
      data.responses.forEach(r => {
         loadedResponses[r.questionId] = r.scoreValue;
      });
      setResponses(loadedResponses);
      setCurrentIndex(data.attempt.currentQuestionIndex || 0);
      setLoading(false);
    } catch (err) {
      addToast('Failed to load assessment', 'error');
      navigate('/app/assessments');
    }
  };

  const handleOptionSelect = async (scoreValue, textValue) => {
    if (saving) return;
    const currentQ = questions[currentIndex];
    const newResponses = { ...responses, [currentQ.id]: scoreValue };
    setResponses(newResponses);
    
    // Auto-save on selection
    try {
       await assessmentAPI.saveResponse(attemptId, {
          questionId: currentQ.id,
          response: textValue,
          scoreValue: scoreValue,
          currentQuestionIndex: currentIndex
       });
       
       // Auto-advance
       setTimeout(() => {
           proceedToNext(newResponses);
       }, 350);
    } catch(err) {
       console.error("Auto-save failed", err);
    }
  };

  const proceedToNext = async (currentResps) => {
    const currentQ = questions[currentIndex];
    const respsToUse = currentResps || responses;
    if (respsToUse[currentQ.id] === undefined) {
       addToast('Please select an option', 'warning');
       return;
    }
    
    if (currentIndex < questions.length - 1) {
       setCurrentIndex(i => i + 1);
       // Save index progress
       try {
          await assessmentAPI.saveResponse(attemptId, {
             questionId: currentQ.id,
             response: currentQ.options.find(o => o.score === respsToUse[currentQ.id])?.text,
             scoreValue: respsToUse[currentQ.id],
             currentQuestionIndex: currentIndex + 1
          });
       } catch (err) {}
    } else {
       // Submit!
       setSaving(true);
       try {
          const res = await assessmentAPI.submitAttempt(attemptId);
          addToast('Assessment submitted successfully.', 'success');
          
          if (res.data.isFinished) {
             navigate('/app/assessments');
          } else if (res.data.nextAssessment) {
             setAttempt({ ...attempt, status: 'SHOW_CONTINUE_PROMPT', nextAss: res.data.nextAssessment });
          } else {
             navigate('/app/assessments');
          }
       } catch (err) {
          addToast('Failed to submit assessment', 'error');
       } finally {
          setSaving(false);
       }
    }
  };

  const handleNext = () => proceedToNext(responses);
  const handlePrev = () => { if (currentIndex > 0) setCurrentIndex(i => i - 1); };

  const startNextAss = async () => {
      setSaving(true);
      try {
         const { data } = await assessmentAPI.start(attempt.nextAss);
         navigate(`/app/assessments/${data.attemptId}`);
      } catch (err) {
         addToast('Failed to start next assessment', 'error');
      } finally {
         setSaving(false);
      }
  };

  if (loading) {
    return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#0F172A]" /></div>;
  }

  if (attempt.status === 'SHOW_CONTINUE_PROMPT') {
      return (
         <div className="h-full flex items-center justify-center p-4">
            <div className="bg-white p-10 rounded-3xl text-center shadow-sm border border-gray-200 animate-in zoom-in-95 max-w-lg w-full">
               <div className="w-16 h-16 bg-[#F4F8FB] rounded-2xl flex items-center justify-center mx-auto mb-6">
                 <CheckCircle2 className="w-8 h-8 text-[#0F172A]" />
               </div>
               <h2 className="text-2xl font-bold text-[#0F172A] mb-3">Continue to your next assessment?</h2>
               <p className="text-slate-500 mb-8 font-medium">Your next recommended clinical screener is ready.</p>
               
               <div className="flex flex-col gap-3">
                  <button onClick={startNextAss} disabled={saving} className="w-full bg-[#0F172A] text-white py-3.5 rounded-xl font-bold shadow-sm hover:bg-black transition-all flex items-center justify-center gap-2">
                     {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Start Next Assessment'}
                  </button>
                  <button onClick={() => navigate('/app/assessments')} disabled={saving} className="w-full bg-white text-[#0F172A] border border-gray-200 py-3.5 rounded-xl font-bold hover:bg-gray-50 transition-all">
                     Continue Later
                  </button>
               </div>
            </div>
         </div>
      );
  }

  const currentQ = questions[currentIndex];
  const progress = Math.round((currentIndex / questions.length) * 100);

  return (
    <div className="h-full font-sans flex flex-col items-center">
      <div className="w-full max-w-3xl mb-4 flex justify-between items-center px-2">
         <button onClick={() => navigate('/app/assessments')} className="text-slate-400 hover:text-[#0F172A] font-bold text-xs uppercase tracking-widest flex items-center gap-2 transition-colors">
            <ArrowLeft size={16}/> Back to List
         </button>
         <div className="font-bold text-[#0F172A] bg-white px-4 py-1.5 rounded-lg border border-gray-200 shadow-sm text-sm">
           {attempt.assessmentId}
         </div>
      </div>

      <div className="w-full max-w-3xl bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-200 relative">
         <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
               <span className="text-xs font-bold tracking-widest text-slate-400 uppercase">Question {currentIndex + 1} of {questions.length}</span>
               <span className="text-xs font-bold text-[#0F172A] bg-[#F4F8FB] px-2 py-1 rounded">{progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
               <div className="h-full bg-[#0F172A] transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
         </div>

         <div className="mb-6 min-h-[80px] flex items-center justify-center text-center animate-in fade-in zoom-in-95 duration-300" key={currentIndex}>
            <h2 className="text-2xl md:text-3xl font-bold leading-snug tracking-tight text-[#0F172A]">{currentQ.text}</h2>
         </div>

         <div className="space-y-2 mb-6 max-w-lg mx-auto" key={`opts-${currentIndex}`}>
            {currentQ.options.map((opt, i) => (
               <button
                  key={i}
                  onClick={() => handleOptionSelect(opt.score, opt.text)}
                  className={`w-full text-center py-3 px-4 rounded-xl border-2 transition-all text-sm font-bold tracking-wide ${
                     responses[currentQ.id] === opt.score
                     ? 'bg-[#F4F8FB] text-[#0F172A] border-[#0F172A]'
                     : 'bg-white text-slate-600 border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                  }`}
               >
                  {opt.text}
               </button>
            ))}
         </div>

         <div className="flex justify-between items-center pt-4 border-t border-gray-100">
            <button 
               onClick={handlePrev}
               disabled={currentIndex === 0 || saving}
               className="px-6 py-2.5 font-bold text-slate-400 hover:text-[#0F172A] disabled:opacity-30 transition-colors text-sm"
            >
               Previous
            </button>
            
            <button 
               onClick={handleNext}
               disabled={saving}
               className="px-8 py-2.5 bg-[#0F172A] text-white rounded-lg text-sm font-bold hover:bg-black transition-colors shadow-sm flex items-center gap-2"
            >
               {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : (currentIndex === questions.length - 1 ? 'Submit' : 'Next Question')}
            </button>
         </div>
      </div>
    </div>
  );
};
