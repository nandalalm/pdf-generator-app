import React, { useState, useEffect } from 'react';
import { Download, GraduationCap, ChevronDown, OctagonAlert, BadgeCheck, X } from 'lucide-react';
import jsPDF from 'jspdf';
import './App.css';

function App() {
  const [formData, setFormData] = useState({
    centerName: 'Edusolve Tuition Center',
    date: new Date().toLocaleDateString('en-CA'),
    tutorName: '',
    subject: '',
    studentName: '',
    studentClass: '',
    focusArea: '',
    rubric: {
      foundational: 0,
      problemSolving: 0,
      communication: 0,
      focus: 0,
      confidence: 0
    },
    observations: {
      foundational: '',
      problemSolving: '',
      communication: '',
      focus: '',
      confidence: ''
    },
    strengths: '',
    improvements: '',
    learningStyle: '',
    estSessions: '',
    immediateGoal: ''
  });

  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const validateField = (name, value) => {
    let error = '';
    const bioFields = ['studentName', 'subject', 'focusArea', 'tutorName', 'immediateGoal'];
    const qualitativeFields = ['strengths', 'improvements'];

    const trimmedValue = value ? value.trim() : '';

    if (name !== 'improvements' && (!value || (value.length > 0 && trimmedValue.length === 0))) {
      error = (name === 'date') ? 'Please select a date' : 'Field cannot be empty';
    } else if (bioFields.includes(name) && trimmedValue.length > 0 && trimmedValue.length < 3) {
      error = 'Minimum 3 characters required';
    } else if (name === 'improvements' && trimmedValue.length > 0 && trimmedValue.length < 3) {
      error = 'Minimum 3 characters required';
    } else if (name === 'strengths' && trimmedValue.length > 0 && trimmedValue.length < 5) {
      error = 'Minimum 5 characters required';
    } else if (name === 'estSessions') {
      if (value && (isNaN(value) || Number(value) <= 0)) {
        error = 'Count > 0 required';
      }
    } else if (name.startsWith('observations.')) {
      if (trimmedValue.length > 0 && trimmedValue.length < 5) {
        error = 'Minimum 5 characters required';
      }
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'date') {
      const year = value.split('-')[0];
      if (year && year.length > 4) return;
    }

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const setRubric = (key, value) => {
    setFormData(prev => ({
      ...prev,
      rubric: { ...prev.rubric, [key]: value }
    }));
    setErrors(prev => ({ ...prev, [`rubric.${key}`]: '' }));
  };

  const validateAll = () => {
    const newErrors = {};
    let fieldsToValidate = ['studentName', 'subject', 'focusArea', 'tutorName', 'immediateGoal', 'strengths', 'improvements', 'estSessions', 'date'];

    fieldsToValidate.forEach(field => {
      const err = validateField(field, formData[field]);
      if (err) newErrors[field] = err;
    });

    if (!formData.studentClass) newErrors.studentClass = "Field cannot be empty";
    if (!formData.learningStyle) newErrors.learningStyle = "Field cannot be empty";

    Object.keys(formData.rubric).forEach(key => {
      if (formData.rubric[key] === 0) newErrors[`rubric.${key}`] = 'Please select a rating';
    });

    Object.keys(formData.observations).forEach(key => {
      const err = validateField(`observations.${key}`, formData.observations[key]);
      if (err) newErrors[`observations.${key}`] = err;
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const downloadPDF = () => {
    if (!validateAll()) {
      setToastMsg('Cannot Export: Some fields have errors or are empty');
      setShowToast(true);
      return;
    }

    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const margin = 20;
      const contentW = pageW - margin * 2;
      const brandRed = [220, 38, 38];
      const textSlate = [15, 23, 42];

      const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const [y, m, d] = dateStr.split('-');
        return `${d}-${m}-${y}`;
      };

      // Helper for wrapping text with standard small 2mm gap
      const renderField = (label, value, x, currentY, isBoldVal = false, customW) => {
        const gap = 2;
        pdf.setFont('helvetica', 'bold');
        const labelW = pdf.getTextWidth(label);
        pdf.text(label, x, currentY);

        pdf.setFont('helvetica', isBoldVal ? 'bold' : 'normal');
        const valX = x + labelW + gap;
        const availW = (customW ? (x + customW) : (margin + contentW)) - valX;
        const lines = pdf.splitTextToSize(value || '', availW);
        pdf.text(lines, valX, currentY);
        return currentY + Math.max(5, lines.length * 4.5 + 2);
      };

      // Header (Red Background)
      pdf.setFillColor(...brandRed);
      pdf.rect(0, 0, pageW, 28, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(22);
      pdf.setTextColor(255, 255, 255);
      pdf.text(formData.centerName.toUpperCase(), margin, 15);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text('STUDENT ASSESSMENT: DEMO SESSION', margin, 22);

      // Metadata
      let y = 38;
      pdf.setTextColor(...textSlate);
      pdf.setFontSize(8);

      const metaY1 = renderField('DATE:', formatDate(formData.date), margin, y, false, 35);
      const metaY2 = renderField('TUTOR:', formData.tutorName.trim().toUpperCase(), margin + 35, y, false, 70);
      const metaY3 = renderField('SUBJECT:', formData.subject.trim().toUpperCase(), margin + 105, y, false, 65);
      y = Math.max(metaY1, metaY2, metaY3);

      y += 8;

      const checkPageBreak = (neededHeight) => {
        if (y + neededHeight > 270) {
          pdf.addPage();
          y = 20;
          return true;
        }
        return false;
      };

      // Section I: Profile
      pdf.setTextColor(...textSlate);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('I. STUDENT PROFILE', margin, y);
      y += 4;
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, y, pageW - margin, y);
      y += 8;

      pdf.setFontSize(9);
      const profY1 = renderField('STUDENT:', formData.studentName.trim().toUpperCase(), margin, y, false, 90);
      const profY2 = renderField('CLASS:', formData.studentClass.trim(), margin + 90, y, false, 80);
      y = Math.max(profY1, profY2);
      y = renderField('PRIMARY OBJECTIVE:', formData.focusArea.trim(), margin, y);

      // Section II: Rubric
      y += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.text('II. PERFORMANCE RUBRIC (1-5 SCALE)', margin, y);
      y += 6;
      pdf.setFillColor(248, 250, 252);
      pdf.rect(margin, y, contentW, 8, 'F');
      pdf.setFontSize(8);
      pdf.setTextColor(...textSlate);
      pdf.text('CRITERIA', margin + 2, y + 5.5);
      pdf.text('SCORE', margin + 68, y + 5.5);
      pdf.text('TUTOR OBSERVATIONS', margin + 87, y + 5.5);

      y += 14;
      const rubricItems = [
        { label: 'Foundational Knowledge', key: 'foundational' },
        { label: 'Problem Solving / Logic', key: 'problemSolving' },
        { label: 'Communication Skills', key: 'communication' },
        { label: 'Focus & Engagement', key: 'focus' },
        { label: 'Confidence Level', key: 'confidence' },
      ];

      pdf.setTextColor(...textSlate);
      rubricItems.forEach((item) => {
        const obsTrimmed = (formData.observations[item.key] || '').trim();
        const obs = pdf.splitTextToSize(obsTrimmed, contentW - 87);
        const itemHeight = Math.max(10, obs.length * 4.5 + 4);
        checkPageBreak(itemHeight);

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.text(item.label.toUpperCase(), margin + 2, y);
        pdf.text(formData.rubric[item.key].toString(), margin + 71, y);

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.text(obs, margin + 87, y);
        y += itemHeight;
      });

      // Section III: Qualitative Analysis
      y += 8;
      checkPageBreak(30);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.text('III. QUALITATIVE ANALYSIS', margin, y);
      y += 4;
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, y, pageW - margin, y);
      y += 10;

      pdf.setFontSize(9);
      y = renderField('CORE STRENGTHS:', formData.strengths.trim(), margin, y);
      y += 2;

      if (formData.improvements.trim()) {
        checkPageBreak(20);
        y = renderField('GROWTH OPPORTUNITIES:', formData.improvements.trim(), margin, y);
        y += 2;
      }

      checkPageBreak(15);
      y = renderField('PRIMARY LEARNING STYLE:', formData.learningStyle.trim(), margin, y);

      // Section IV: Proposed Learning Roadmap
      y += 8;
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('IV. PROPOSED LEARNING ROADMAP', margin, y);
      y += 4;
      pdf.line(margin, y, pageW - margin, y);
      y += 10;
      pdf.setFontSize(9);
      y = renderField('ESTIMATED SESSIONS / WEEK:', formData.estSessions.trim(), margin, y);
      y += 2;
      y = renderField('IMMEDIATE MILESTONE:', formData.immediateGoal.trim(), margin, y, false);

      pdf.save(`${formData.studentName.trim().replace(/\s+/g, '_')}_Assessment.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-white z-[200] flex flex-col items-center justify-center font-['Outfit']">
        <div className="flex flex-col items-center gap-6 animate-pulse-soft">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-[1.5rem] sm:rounded-[2rem] flex items-center justify-center shadow-2xl shadow-red-100">
            <GraduationCap size={32} className="text-white sm:w-10 sm:h-10" />
          </div>
          <div className="text-center space-y-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{formData.centerName}</h1>
            <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-[0.2em] sm:tracking-[0.3em]">Student Assessment</p>
          </div>
        </div>

        <div className="mt-12 w-48 h-1 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-red-600 animate-progress"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-4 sm:py-8 px-4 flex justify-center items-start relative select-none">
      <div className="w-full max-w-4xl space-y-3 sm:space-y-4">

        {/* Header */}
        <div className="bg-white px-5 sm:px-8 py-4 sm:py-6 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-200 shadow-xl flex flex-col [@media(min-width:505px)]:flex-row items-center justify-between sticky top-4 z-50 gap-4 sm:gap-0">
          <div className="flex items-center gap-4 sm:gap-5 w-full [@media(min-width:505px)]:w-auto">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-600 rounded-xl sm:rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-red-200 flex-shrink-0">
              <GraduationCap size={24} className="sm:w-7 sm:h-7" />
            </div>
            <div className="flex-1 min-w-0">
              <input
                name="centerName"
                value={formData.centerName}
                onChange={handleChange}
                className="text-base sm:text-lg font-black tracking-tight text-slate-800 outline-none bg-transparent w-full focus:underline decoration-slate-900 underline-offset-4 truncate"
              />
              <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] leading-none mt-1 sm:mt-1.5">Student Assessment</p>
            </div>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 w-full [@media(min-width:505px)]:w-auto justify-end">
            <button
              onClick={downloadPDF}
              className="w-full sm:w-auto px-6 sm:px-10 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl font-black text-[10px] sm:text-xs flex items-center justify-center gap-2 sm:gap-3 transition-all active:scale-95 shadow-2xl bg-slate-900 border-2 border-slate-900 text-white shadow-slate-200 hover:bg-slate-800"
            >
              <Download size={16} className="sm:w-[18px] sm:h-[18px]" strokeWidth={3} />
              EXPORT PDF
            </button>
          </div>
        </div>

        <div className="space-y-3 sm:space-y-6 pt-2 sm:pt-4">
          {/* <div className="flex justify-start px-2">
            <p className="text-[10px] text-slate-400 font-bold italic tracking-wide flex items-center gap-1.5">
              Fields with <span className="text-red-500 text-xs">*</span> are required
            </p>
          </div> */}
          <div className="bg-white p-5 sm:p-10 rounded-[1.25rem] sm:rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8 sm:space-y-10">

            {/* 01. Bio */}
            <section className="space-y-5 sm:space-y-6">
              <div className="flex items-center gap-3 sm:gap-4 pb-3 border-b border-slate-50">
                <div className="w-1.5 h-5 sm:h-6 bg-red-600 rounded-full"></div>
                <h2 className="text-[11px] sm:text-sm font-black text-slate-800 uppercase tracking-[0.2em]">01. Profile & Session Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 sm:gap-y-8">
                {[
                  { label: 'Student Name', name: 'studentName', placeholder: 'e.g. Aman' },
                  { label: 'Subject', name: 'subject', placeholder: 'e.g. Mathematics' }
                ].map(field => (
                  <div key={field.name} className="space-y-1.5 sm:space-y-2">
                    <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest flex justify-between">{field.label} <span className="text-red-500 ml-1 text-xs">*</span></label>
                    <input name={field.name} required value={formData[field.name]} onChange={handleChange} placeholder={field.placeholder} className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm transition-all text-slate-600" />
                    <div className="h-3 sm:h-4">
                      {errors[field.name] && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none">{errors[field.name]}</p>}
                    </div>
                  </div>
                ))}

                {/* Shuffled: Current Class instead of Objective */}
                <div className="space-y-1.5 sm:space-y-2 relative">
                  <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest flex justify-between">Current Class <span className="text-red-500 ml-1 text-xs">*</span></label>
                  <select name="studentClass" required value={formData.studentClass} onChange={handleChange} className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm appearance-none cursor-pointer text-slate-600">
                    <option value="">select</option>
                    {['LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute top-9 sm:top-10 right-4 text-slate-400 pointer-events-none" />
                  <div className="h-3 sm:h-4">
                    {errors.studentClass && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none">{errors.studentClass}</p>}
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest flex justify-between">Lead Tutor <span className="text-red-500 ml-1 text-xs">*</span></label>
                  <input name="tutorName" required value={formData.tutorName} onChange={handleChange} placeholder="Evaluator name" className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm transition-all text-slate-600" />
                  <div className="h-3 sm:h-4">
                    {errors.tutorName && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none">{errors.tutorName}</p>}
                  </div>
                </div>

                {/* Shuffled: Date instead of Class */}
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest flex justify-between">Session Date <span className="text-red-500 ml-1 text-xs">*</span></label>
                  <input type="date" name="date" required value={formData.date} onChange={handleChange} className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm transition-all text-slate-600 uppercase" />
                  <div className="h-3 sm:h-4">
                    {errors.date && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none">{errors.date}</p>}
                  </div>
                </div>

                {/* Shuffled: Primary Objective instead of Date + Multiline */}
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest flex justify-between">Primary Objective <span className="text-red-500 ml-1 text-xs">*</span></label>
                  <textarea
                    name="focusArea"
                    required
                    rows={1}
                    value={formData.focusArea}
                    onChange={handleChange}
                    onInput={(e) => {
                      e.target.style.height = 'auto';
                      e.target.style.height = e.target.scrollHeight + 'px';
                    }}
                    placeholder="e.g. Master Linear Equations"
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm transition-all text-slate-600 resize-none overflow-hidden"
                  />
                  <div className="h-3 sm:h-4">
                    {errors.focusArea && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none">{errors.focusArea}</p>}
                  </div>
                </div>
              </div>
            </section>

            {/* 02. Assessment */}
            <section className="space-y-5 sm:space-y-6 pt-2">
              <div className="flex items-center gap-3 sm:gap-4 pb-3 border-b border-slate-50">
                <div className="w-1.5 h-5 sm:h-6 bg-red-600 rounded-full"></div>
                <h2 className="text-[11px] sm:text-sm font-black text-slate-800 uppercase tracking-[0.2em]">02. Numerical Evaluation</h2>
              </div>
              <div className="space-y-3">
                <div className="hidden md:grid grid-cols-[180px_240px_1fr] gap-8 px-4 py-3 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-slate-100 mb-2">
                  <div>Metric Segment</div>
                  <div className="text-center">Score (1-5)</div>
                  <div>Observation Details</div>
                </div>
                {[
                  { id: 'foundational', label: 'Foundational' },
                  { id: 'problemSolving', label: 'Logic / App' },
                  { id: 'communication', label: 'Communication' },
                  { id: 'focus', label: 'Engagement' },
                  { id: 'confidence', label: 'Confidence' },
                ].map(item => (
                  <div key={item.id} className="space-y-0.5">
                    <div className="grid grid-cols-1 md:grid-cols-[180px_240px_1fr] items-start gap-2 sm:gap-6 py-2.5 sm:py-4 border-b border-slate-50 last:border-0 px-2 rounded-2xl transition-all hover:bg-slate-50/50">
                      <div className="text-[12px] sm:text-[13px] font-black text-slate-900 tracking-tight uppercase leading-none mt-2 sm:mt-4">
                        {item.label} <span className="text-red-500 ml-0.5">*</span>
                      </div>
                      <div className="flex justify-center mt-1 sm:mt-2">
                        <div className="relative">
                          <div className="flex justify-center gap-1.5 sm:gap-2">
                            {[1, 2, 3, 4, 5].map(v => (
                              <button
                                key={v}
                                onClick={() => setRubric(item.id, v)}
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl font-black text-[10px] sm:text-[11px] transition-all border-2 ${formData.rubric[item.id] === v ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-200 scale-110' : (errors[`rubric.${item.id}`] ? 'bg-red-50/50 text-red-200 border-red-200 hover:border-red-300' : 'bg-white text-slate-300 border-slate-300 hover:border-slate-400 hover:text-slate-900 hover:bg-slate-50/50')}`}
                              >
                                {v}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="relative space-y-1 w-full mt-1 sm:mt-0">
                        <textarea
                          name={`observations.${item.id}`}
                          required
                          rows={1}
                          value={formData.observations[item.id]}
                          onChange={handleChange}
                          onInput={(e) => {
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                          }}
                          placeholder="Add specific evidence..."
                          className="w-full px-3 sm:px-4 py-2 bg-transparent border-b-2 border-slate-100 focus:border-slate-900 outline-none text-[12px] sm:text-[13px] font-medium italic transition-all text-slate-600 resize-none overflow-hidden"
                        />
                        {errors[`observations.${item.id}`] && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none italic">{errors[`observations.${item.id}`]}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 03. Qualitative & Roadmap */}
            <section className="space-y-5 sm:space-y-6 pt-2">
              <div className="flex items-center gap-3 sm:gap-4 pb-3 border-b border-slate-50">
                <div className="w-1.5 h-5 sm:h-6 bg-red-600 rounded-full"></div>
                <h2 className="text-[11px] sm:text-sm font-black text-slate-800 uppercase tracking-[0.2em]">03. Qualitative Summary & Roadmap</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-10">
                {/* Core Strengths */}
                <div className="space-y-1 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest">CORE STRENGTHS <span className="text-red-500 ml-1 text-xs">*</span></label>
                  <textarea name="strengths" required value={formData.strengths} onChange={handleChange} rows="3" className="mt-1 w-full min-h-[100px] sm:min-h-[110px] px-4 sm:px-5 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:border-slate-900 outline-none text-xs sm:text-sm font-medium resize-none transition-all leading-relaxed text-slate-600" placeholder="List core competencies..." />
                  {errors.strengths && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none mt-1.5">{errors.strengths}</p>}
                </div>

                {/* Growth Opportunities */}
                <div className="space-y-1 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest">GROWTH OPPORTUNITIES (Optional)</label>
                  <textarea name="improvements" value={formData.improvements} rows="3" onChange={handleChange} className="mt-1 w-full min-h-[100px] sm:min-h-[110px] px-4 sm:px-5 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:border-slate-900 outline-none text-xs sm:text-sm font-medium resize-none transition-all leading-relaxed text-slate-600" placeholder="Future focus areas..." />
                  {errors.improvements && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none mt-1.5">{errors.improvements}</p>}
                </div>
              </div>

              {/* ✅ SMART RESPONSIVE GRID ALIGNMENT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-10 pt-4 border-t border-slate-50 items-start mx-1 sm:mx-2">
                <div className="grid grid-cols-1 min-[401px]:grid-cols-[1fr_150px] gap-4 sm:gap-6 items-start">
                  {/* Learning Style */}
                  <div className="relative space-y-1.5 sm:space-y-2">
                    <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest h-5 flex items-end">LEARNING STYLE <span className="text-red-500 ml-1 text-xs">*</span></label>
                    <select name="learningStyle" required value={formData.learningStyle} onChange={handleChange} className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm appearance-none cursor-pointer text-slate-600 h-[38px] sm:h-[46px]">
                      <option value="">select</option>
                      {["Visual", "Auditory", "Kinesthetic"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute top-[38px] sm:top-[46px] right-4 text-slate-400 pointer-events-none" />
                    <div className="h-4 sm:h-5 flex items-start">
                      {errors.learningStyle && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none py-1">{errors.learningStyle}</p>}
                    </div>
                  </div>

                  {/* Sessions */}
                  <div className="space-y-1.5 sm:space-y-2">
                    <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest block h-5 flex items-end">SESSIONS / WEEK <span className="text-red-500 ml-1 text-xs">*</span></label>
                    <input name="estSessions" required value={formData.estSessions} onChange={handleChange} placeholder="e.g. 2" className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm text-slate-600 h-[38px] sm:h-[46px]" />
                    <div className="h-4 sm:h-5 flex items-start">
                      {errors.estSessions && <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none py-1 whitespace-nowrap">{errors.estSessions}</p>}
                    </div>
                  </div>
                </div>

                {/* Immediate Milestone Multiline */}
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[9px] sm:text-[10px] font-black text-slate-900 uppercase tracking-widest h-5 flex items-end">IMMEDIATE MILESTONE <span className="text-red-500 ml-1 text-xs">*</span></label>
                  <textarea
                    name="immediateGoal"
                    required
                    rows={1}
                    value={formData.immediateGoal}
                    onChange={handleChange}
                    onInput={(e) => {
                      e.target.style.height = 'auto';
                      const newHeight = Math.max(e.target.scrollHeight, (window.innerWidth < 640 ? 38 : 46));
                      e.target.style.height = newHeight + 'px';
                    }}
                    placeholder="e.g. Master Linear Equations"
                    style={{ minHeight: (window.innerWidth < 640 ? '38px' : '46px') }}
                    className="w-full px-4 sm:px-5 py-2 sm:py-3 bg-slate-50/50 border-b-2 border-slate-100 focus:border-slate-900 outline-none font-medium text-xs sm:text-sm transition-all text-slate-600 resize-none overflow-hidden"
                  />
                  <div className="h-4 sm:h-5 flex items-start -mt-1">
                    {errors.immediateGoal && (
                      <p className="text-[9px] sm:text-[10px] text-red-500 font-bold leading-none py-1">
                        {errors.immediateGoal}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="h-6 sm:h-10"></div>
      </div>

      {/* Premium Toast UI */}
      {showToast && (
        <div className="fixed bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-5 duration-300 w-[90%] sm:w-auto">
          <div className="bg-slate-900 text-white px-5 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-2xl flex items-center gap-3 sm:gap-4 border border-slate-700/50 min-w-[280px] sm:min-w-[320px]">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-red-500/20 rounded-lg flex items-center justify-center">
              <OctagonAlert size={16} className="text-red-500 sm:w-[18px] sm:h-[18px]" />
            </div>
            <p className="text-xs sm:text-sm font-medium tracking-tight flex-1">{toastMsg}</p>
            <button onClick={() => setShowToast(false)} className="hover:bg-white/10 p-1 rounded-md transition-colors">
              <X size={14} className="text-slate-400 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
