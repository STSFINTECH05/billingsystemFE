import React, { useState, useEffect, useRef } from 'react';
import {
  Calculator,
  Calendar,
  FileText,
  History,
  Copy,
  Trash2,
  X,
  Delete,
  Check,
} from 'lucide-react';

export const RightUtilityRail = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('calculator'); // 'calculator' | 'calendar' | 'notes' | null

  useEffect(() => {
    if (!isOpen) {
      setActiveTab('calculator');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Calculator State
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [tape, setTape] = useState([]);
  const [copied, setCopied] = useState(false);

  // Notes State
  const [quickNote, setQuickNote] = useState(() => {
    return localStorage.getItem('sts_quick_notes') || '';
  });

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    localStorage.setItem('sts_quick_notes', quickNote);
  }, [quickNote]);

  // Keyboard support when calculator is open
  useEffect(() => {
    if (activeTab !== 'calculator') return;

    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const key = e.key;

      if (key >= '0' && key <= '9') {
        handleDigit(key);
      } else if (key === '.') {
        handleDigit('.');
      } else if (key === '+' || key === '-') {
        handleOp(key);
      } else if (key === '*') {
        handleOp('×');
      } else if (key === '/') {
        e.preventDefault();
        handleOp('÷');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEqual();
      } else if (key === 'Backspace') {
        handleBackspace();
      } else if (key === 'Escape') {
        handleAC();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, display, expression, tape]);

  // Calculator Handler functions
  const handleDigit = (digit) => {
    if (display === '0' && digit !== '.') {
      setDisplay(digit);
    } else if (digit === '.' && display.includes('.')) {
      return;
    } else {
      setDisplay((prev) => prev + digit);
    }
  };

  const handleOp = (op) => {
    if (expression.endsWith('=')) {
      setExpression(`${display} ${op}`);
      setDisplay('0');
      return;
    }
    setExpression(`${expression} ${display} ${op}`);
    setDisplay('0');
  };

  const handleEqual = () => {
    if (!expression || expression.endsWith('=')) return;

    const fullExpr = `${expression} ${display}`;
    try {
      // Safely evaluate basic math formula
      const sanitized = fullExpr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/[^0-9+\-*/.]/g, '');

      // Evaluate safely
      const numResult = Function(`'use strict'; return (${sanitized})`)();
      const formattedResult = Number.isFinite(numResult)
        ? Math.round(numResult * 1000) / 1000
        : 0;

      const newEntry = {
        id: Date.now(),
        expr: fullExpr,
        result: formattedResult,
      };

      setTape((prev) => [newEntry, ...prev]);
      setDisplay(String(formattedResult));
      setExpression(`${fullExpr} =`);
    } catch {
      setDisplay('Error');
    }
  };

  const handleAC = () => {
    setDisplay('0');
    setExpression('');
  };

  const handleBackspace = () => {
    if (display.length <= 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay((prev) => prev.slice(0, -1));
    }
  };

  const handleQuickGst = () => {
    const val = parseFloat(display) || 0;
    const gstAmt = (val * 18) / 100;
    const totalWithGst = val + gstAmt;

    const newEntry = {
      id: Date.now(),
      expr: `₹${val} + 18% GST`,
      result: Math.round(totalWithGst * 100) / 100,
    };
    setTape((prev) => [newEntry, ...prev]);
    setDisplay(String(Math.round(totalWithGst * 100) / 100));
    setExpression(`₹${val} + 18% GST =`);
  };

  const handleQuickDiscount = () => {
    const val = parseFloat(display) || 0;
    const discAmt = (val * 10) / 100;
    const totalAfterDisc = val - discAmt;

    const newEntry = {
      id: Date.now(),
      expr: `₹${val} - 10% Disc`,
      result: Math.round(totalAfterDisc * 100) / 100,
    };
    setTape((prev) => [newEntry, ...prev]);
    setDisplay(String(Math.round(totalAfterDisc * 100) / 100));
    setExpression(`₹${val} - 10% Disc =`);
  };

  const handleQuickInr = () => {
    const val = parseFloat(display) || 0;
    const formatted = `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    const newEntry = {
      id: Date.now(),
      expr: `INR Format (${val})`,
      result: val,
    };
    setTape((prev) => [newEntry, ...prev]);
    setExpression(formatted);
  };

  const handleQuickCompare = () => {
    if (tape.length < 2) return;
    const latest = tape[0].result;
    const prev = tape[1].result;
    const diff = latest - prev;
    const pct = prev !== 0 ? ((diff / prev) * 100).toFixed(1) : '0';

    const newEntry = {
      id: Date.now(),
      expr: `Compare (${latest} vs ${prev})`,
      result: `${diff >= 0 ? '+' : ''}${diff} (${pct}%)`,
    };
    setTape((p) => [newEntry, ...p]);
  };

  const clearTape = () => {
    setTape([]);
    handleAC();
  };

  const runningTotal = tape.reduce((acc, t) => {
    const num = typeof t.result === 'number' ? t.result : parseFloat(t.result) || 0;
    return acc + num;
  }, 0);

  const copyRunningTotal = () => {
    const textToCopy = `₹${runningTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Calendar render helper
  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthName = currentDate.toLocaleString('default', { month: 'long' });

    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }

    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
            className="px-2 py-1 bg-[#FFFDF0] border border-[#D97706]/40 text-[#1E103E] rounded hover:bg-[#FFF9E6] text-xs font-bold"
          >
            &lt; Prev
          </button>
          <span className="font-bold text-sm text-[#1E103E]">
            {monthName} {year}
          </span>
          <button
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
            className="px-2 py-1 bg-[#FFFDF0] border border-[#D97706]/40 text-[#1E103E] rounded hover:bg-[#FFF9E6] text-xs font-bold"
          >
            Next &gt;
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-[#5B4E7A]">
          <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {days.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} />;
            }
            const isToday =
              day === new Date().getDate() &&
              month === new Date().getMonth() &&
              year === new Date().getFullYear();

            return (
              <div
                key={day}
                className={`py-2 rounded-lg font-semibold transition ${
                  isToday
                    ? 'bg-[#D97706] text-white shadow-xs'
                    : 'bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-[#FFF9E6]'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex shrink-0 h-full select-none z-30">
      {/* Slide-out Panel (when open) */}
      {activeTab && (
        <div className="w-80 sm:w-96 bg-[#FFF9E6] border-l border-[#D97706] shadow-xl flex flex-col h-full animate-in slide-in-from-right duration-200">
          {/* Panel Header */}
          <div className="h-14 px-4 bg-[#FFFDF0] border-b border-[#D97706]/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-[#1E103E] font-bold text-sm uppercase tracking-wider">
              {activeTab === 'calculator' && (
                <>
                  <Calculator size={18} className="text-[#D97706]" />
                  <span>CALCULATOR</span>
                </>
              )}
              {activeTab === 'calendar' && (
                <>
                  <Calendar size={18} className="text-[#D97706]" />
                  <span>CALENDAR</span>
                </>
              )}
              {activeTab === 'notes' && (
                <>
                  <FileText size={18} className="text-[#D97706]" />
                  <span>QUICK NOTES</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1">
              {activeTab === 'calculator' && (
                <>
                  <button
                    onClick={copyRunningTotal}
                    className="p-1.5 text-[#5B4E7A] hover:text-[#D97706] hover:bg-[#FFF9E6] rounded-lg transition"
                    title="Copy Running Total"
                  >
                    {copied ? <Check size={16} className="text-[#059669]" /> : <Copy size={16} />}
                  </button>
                  <button
                    onClick={clearTape}
                    className="p-1.5 text-[#5B4E7A] hover:text-[#DC2626] hover:bg-[#DC2626]/10 rounded-lg transition"
                    title="Clear Tape & History"
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
              <button
                onClick={() => setActiveTab(null)}
                className="p-1.5 text-[#5B4E7A] hover:text-[#1E103E] hover:bg-[#DCD3EE]/50 rounded-lg transition"
                title="Close Panel"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* CALCULATOR TAB CONTENT */}
          {activeTab === 'calculator' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Tape / Display Area */}
              <div className="p-3 bg-[#FFFDF0] border-b border-[#D97706]/30 flex flex-col justify-between shrink-0 max-h-56 overflow-y-auto font-mono">
                {tape.length === 0 ? (
                  <div className="py-3 text-center">
                    <p className="text-xs font-bold text-[#1E103E]">Start typing to record Tape</p>
                    <p className="text-[11px] text-[#5B4E7A]">Live mathematical ledger calculations</p>
                  </div>
                ) : (
                  <div className="space-y-1.5 mb-2 max-h-36 overflow-y-auto pr-1">
                    {tape.map((t) => (
                      <div key={t.id} className="flex justify-between items-center text-xs text-[#5B4E7A] border-b border-[#D97706]/15 pb-1">
                        <span className="truncate max-w-[180px]">{t.expr}</span>
                        <span className="font-bold text-[#1E103E]">
                          {typeof t.result === 'number'
                            ? `₹${t.result.toLocaleString('en-IN')}`
                            : t.result}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-right pt-2 border-t border-[#D97706]/20">
                  <div className="text-[10px] uppercase font-bold text-[#5B4E7A] tracking-widest">SET BASE</div>
                  <div className="text-xs text-[#5B4E7A] h-4 truncate">{expression}</div>
                  <div className="text-3xl font-black text-[#1E103E] tracking-tight">{display}</div>
                </div>
              </div>

              {/* Quick Action Pill Buttons */}
              <div className="p-2.5 bg-[#FFF9E6] border-b border-[#D97706]/20 grid grid-cols-4 gap-1.5 shrink-0">
                <button
                  onClick={handleQuickGst}
                  className="py-1.5 px-2 bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-lg text-xs font-bold transition shadow-2xs"
                >
                  % GST
                </button>
                <button
                  onClick={handleQuickDiscount}
                  className="py-1.5 px-2 bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-lg text-xs font-bold transition shadow-2xs"
                >
                  Discount
                </button>
                <button
                  onClick={handleQuickInr}
                  className="py-1.5 px-2 bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-lg text-xs font-bold transition shadow-2xs"
                >
                  INR
                </button>
                <button
                  onClick={handleQuickCompare}
                  className="py-1.5 px-2 bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-lg text-xs font-bold transition shadow-2xs"
                >
                  Compare
                </button>
              </div>

              {/* Keypad Grid */}
              <div className="p-3 bg-[#FFF9E6] flex-1 grid grid-cols-4 gap-2 text-sm font-bold">
                {/* Row 1 */}
                <button
                  onClick={handleAC}
                  className="bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/30 hover:bg-[#DC2626]/20 rounded-xl py-2.5 transition active:scale-95"
                >
                  AC
                </button>
                <button
                  onClick={handleBackspace}
                  className="bg-[#FFFDF0] border border-[#D97706]/30 text-[#1E103E] hover:bg-[#FFF9E6] rounded-xl py-2.5 flex items-center justify-center transition active:scale-95"
                >
                  <Delete size={18} />
                </button>
                <button
                  onClick={() => handleOp('÷')}
                  className="bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-xl py-2.5 transition active:scale-95 text-base"
                >
                  ÷
                </button>
                <button
                  onClick={() => handleOp('×')}
                  className="bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-xl py-2.5 transition active:scale-95 text-base"
                >
                  ×
                </button>

                {/* Row 2 */}
                <button onClick={() => handleDigit('7')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">7</button>
                <button onClick={() => handleDigit('8')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">8</button>
                <button onClick={() => handleDigit('9')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">9</button>
                <button onClick={() => handleOp('-')} className="bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-xl py-2.5 transition active:scale-95 text-base">-</button>

                {/* Row 3 */}
                <button onClick={() => handleDigit('4')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">4</button>
                <button onClick={() => handleDigit('5')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">5</button>
                <button onClick={() => handleDigit('6')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">6</button>
                <button onClick={() => handleOp('+')} className="bg-[#FFFDF0] border border-[#D97706]/40 text-[#D97706] hover:bg-[#D97706] hover:text-white rounded-xl py-2.5 transition active:scale-95 text-base">+</button>

                {/* Row 4 & 5 Grid Span */}
                <button onClick={() => handleDigit('1')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">1</button>
                <button onClick={() => handleDigit('2')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">2</button>
                <button onClick={() => handleDigit('3')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">3</button>

                {/* Equals button spans 2 rows */}
                <button
                  onClick={handleEqual}
                  className="row-span-2 bg-[#D97706] text-white hover:bg-[#C26405] rounded-xl flex items-center justify-center text-2xl font-bold transition shadow-md active:scale-95"
                >
                  =
                </button>

                {/* Row 5 */}
                <button onClick={() => handleDigit('00')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95 text-xs">SCI</button>
                <button onClick={() => handleDigit('0')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">0</button>
                <button onClick={() => handleDigit('.')} className="bg-[#FFFDF0] border border-[#D97706]/20 text-[#1E103E] hover:bg-white rounded-xl py-2.5 transition active:scale-95">.</button>
              </div>

              {/* Bottom Footer inside Calculator Panel */}
              <div className="p-3 bg-[#FFFDF0] border-t border-[#D97706]/30 flex items-center justify-between text-xs shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#5B4E7A] block">TAPE RUNNING TOTAL</span>
                  <span className="font-extrabold text-sm text-[#059669]">
                    ₹{runningTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#D97706]/15 text-[#D97706] font-bold text-[11px] border border-[#D97706]/30">
                  {tape.length} {tape.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>
            </div>
          )}

          {/* CALENDAR TAB CONTENT */}
          {activeTab === 'calendar' && (
            <div className="flex-1 overflow-y-auto bg-[#FFFDF0]">
              {renderCalendar()}
            </div>
          )}

          {/* NOTES TAB CONTENT */}
          {activeTab === 'notes' && (
            <div className="flex-1 flex flex-col p-4 bg-[#FFFDF0]">
              <label className="text-xs font-bold text-[#1E103E] uppercase tracking-wider mb-2">
                Scratchpad &amp; Billing Reminders
              </label>
              <textarea
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder="Write quick notes, customer requests, or pending stock reminders here..."
                className="flex-1 p-3 bg-[#FFF9E6] border border-[#D97706]/30 rounded-xl text-xs text-[#1E103E] focus:outline-none focus:ring-2 focus:ring-[#D97706]/40 resize-none font-sans leading-relaxed"
              />
              <p className="text-[10px] text-[#5B4E7A] mt-2 text-right">Auto-saved locally</p>
            </div>
          )}
        </div>
      )}

      {/* Slim Vertical Icon Rail on Far Right */}
      <div className="w-12 shrink-0 bg-[#EDE7FA] border-l border-[#DCD3EE] flex flex-col items-center py-4 gap-3 z-30">
        <button
          onClick={() => setActiveTab(activeTab === 'calendar' ? null : 'calendar')}
          className={`p-2 rounded-xl transition ${
            activeTab === 'calendar'
              ? 'bg-[#FFF9E6] text-[#D97706] border border-[#D97706] shadow-xs'
              : 'text-[#2E1B5B] hover:bg-[#DCD3EE]/60 hover:text-[#1E103E]'
          }`}
          title="Toggle Calendar"
        >
          <Calendar size={19} />
        </button>

        <button
          onClick={() => setActiveTab(activeTab === 'calculator' ? null : 'calculator')}
          className={`p-2 rounded-xl transition ${
            activeTab === 'calculator'
              ? 'bg-[#FFF9E6] text-[#D97706] border border-[#D97706] shadow-xs'
              : 'text-[#2E1B5B] hover:bg-[#DCD3EE]/60 hover:text-[#1E103E]'
          }`}
          title="Toggle Tape Calculator"
        >
          <Calculator size={19} />
        </button>

        <button
          onClick={() => setActiveTab(activeTab === 'notes' ? null : 'notes')}
          className={`p-2 rounded-xl transition ${
            activeTab === 'notes'
              ? 'bg-[#FFF9E6] text-[#D97706] border border-[#D97706] shadow-xs'
              : 'text-[#2E1B5B] hover:bg-[#DCD3EE]/60 hover:text-[#1E103E]'
          }`}
          title="Toggle Quick Notes"
        >
          <FileText size={19} />
        </button>
      </div>
    </div>
  );
};

export default RightUtilityRail;
