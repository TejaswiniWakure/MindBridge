import re

with open('src/pages/user/AssessmentFlow.jsx', 'r') as f:
    content = f.read()

old_logic = """  const handleOptionSelect = async (scoreValue, textValue) => {
    if (saving) return;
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
    } catch(err) {
       console.error("Auto-save failed", err);
    }
  };

  const handleNext = async () => {
    if (responses[currentQ.id] === undefined) {
       addToast('Please select an option', 'warning');
       return;
    }
    
    if (currentIndex < questions.length - 1) {
       setCurrentIndex(i => i + 1);
       // Save index progress
       try {
          await assessmentAPI.saveResponse(attemptId, {
             questionId: currentQ.id,
             response: currentQ.options.find(o => o.score === responses[currentQ.id])?.text,
             scoreValue: responses[currentQ.id],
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
             navigate('/app/assessments'); // Go back to recommendation page to see generate snapshot button
          } else if (res.data.nextAssessment) {
             // Let user decide if they want to continue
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
  };"""

new_logic = """  const handleOptionSelect = async (scoreValue, textValue) => {
    if (saving) return;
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
             navigate('/app/assessments'); // Go back to recommendation page to see generate snapshot button
          } else if (res.data.nextAssessment) {
             // Let user decide if they want to continue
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

  const handleNext = () => proceedToNext(responses);"""

# Font UI Update
old_ui = """         <div className="mb-12 min-h-[120px] flex items-center">
            <h2 className="text-2xl md:text-3xl font-serif font-bold leading-tight">{currentQ.text}</h2>
         </div>

         <div className="space-y-3 mb-12">
            {currentQ.options.map((opt, i) => (
               <button
                  key={i}
                  onClick={() => handleOptionSelect(opt.score, opt.text)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all text-sm font-medium ${
                     responses[currentQ.id] === opt.score
                     ? 'bg-[#202020] text-white border-[#202020] shadow-md scale-[1.01]'
                     : 'bg-[#F6F6F4] text-[#555555] border-[#DCDCDC] hover:border-[#858585] hover:bg-white'
                  }`}
               >
                  {opt.text}
               </button>
            ))}
         </div>"""

new_ui = """         <div className="mb-14 min-h-[140px] flex items-center justify-center text-center animate-in fade-in zoom-in-95 duration-300" key={currentIndex}>
            <h2 className="text-3xl md:text-4xl font-serif font-medium leading-relaxed tracking-wide text-[#111]">{currentQ.text}</h2>
         </div>

         <div className="space-y-4 mb-12 max-w-xl mx-auto" key={`opts-${currentIndex}`}>
            {currentQ.options.map((opt, i) => (
               <button
                  key={i}
                  onClick={() => handleOptionSelect(opt.score, opt.text)}
                  className={`w-full text-center p-6 rounded-3xl border-2 transition-all text-base md:text-lg font-serif tracking-wide ${
                     responses[currentQ.id] === opt.score
                     ? 'bg-[#202020] text-white border-[#202020] shadow-xl scale-[1.02] transform'
                     : 'bg-white text-[#444] border-[#E8E8E8] hover:border-[#202020] hover:bg-[#FAFAFA] hover:shadow-md'
                  }`}
               >
                  {opt.text}
               </button>
            ))}
         </div>"""

content = content.replace(old_logic, new_logic).replace(old_ui, new_ui)

with open('src/pages/user/AssessmentFlow.jsx', 'w') as f:
    f.write(content)
