import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  ChevronRight, 
  ChevronLeft, 
  AlertCircle,
  Timer,
  HelpCircle,
  Trophy,
  X
} from 'lucide-react';
import { quizService } from '../../services/quiz.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';

interface QuizAttemptProps {
  quizId: string;
  onComplete: (score: number) => void;
  onCancel: () => void;
}

/**
 * @purpose Interface for students to attempt a quiz
 * @author EduMaster Architect
 */
const QuizAttempt: React.FC<QuizAttemptProps> = ({ quizId, onComplete, onCancel }) => {
  const [quiz, setQuiz] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || isFinished) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev !== null ? prev - 1 : null));
    }, 1000);

    if (timeLeft === 0) {
      handleSubmit();
    }

    return () => clearInterval(timer);
  }, [timeLeft, isFinished]);

  const fetchQuiz = async () => {
    try {
      const data = await quizService.getQuizById(quizId) as any;
      if (!data) throw new Error('Quiz not found');
      setQuiz(data);
      if (data.timeLimit) {
        setTimeLeft(data.timeLimit * 60);
      }
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to load quiz' });
      onCancel();
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (questionIndex: number, optionIndex: number) => {
    setAnswers({ ...answers, [questionIndex]: optionIndex });
  };

  const handleSubmit = async () => {
    if (isFinished) return;

    let correctCount = 0;
    quiz.questions.forEach((q: any, idx: number) => {
      if (answers[idx] === q.correctOption) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    setFinalScore(score);
    setIsFinished(true);

    try {
      await quizService.saveQuizAttempt(quizId, user.uid, answers, score, 'submitted');
      addToast({ type: 'success', message: 'Quiz submitted successfully' });
    } catch (error) {
      console.error('Failed to save quiz attempt:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) return <Loader fullScreen />;

  if (isFinished) {
    return (
      <div className="fixed inset-0 z-[200] bg-white flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-8 animate-in zoom-in-95 duration-500">
          <div className="relative inline-block">
            <div className="h-32 w-32 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
              <Trophy className="h-16 w-16 text-accent" />
            </div>
            <div className="absolute -top-2 -right-2 h-12 w-12 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black border-4 border-white shadow-lg">
              {finalScore}%
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Quiz <span className="text-accent">Completed!</span></h2>
            <p className="text-slate-500 font-medium mt-2">
              You scored {finalScore}% on the {quiz.title}.
            </p>
          </div>

          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold text-slate-500">Correct Answers</span>
              <span className="font-black text-slate-900">
                {Math.round((finalScore / 100) * quiz.questions.length)} / {quiz.questions.length}
              </span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${finalScore}%` }}></div>
            </div>
          </div>

          <button 
            onClick={() => onComplete(finalScore)}
            className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all text-xs uppercase tracking-widest shadow-xl"
          >
            Return to Course
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];

  return (
    <div className="fixed inset-0 z-[200] bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-accent text-white flex items-center justify-center">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-black text-slate-900 uppercase tracking-tight leading-none">{quiz.title}</h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {timeLeft !== null && (
            <div className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl border font-black text-sm",
              timeLeft < 60 ? "bg-danger/10 text-danger border-danger/20 animate-pulse" : "bg-slate-50 text-slate-600 border-slate-200"
            )}>
              <Timer className="h-4 w-4" />
              {formatTime(timeLeft)}
            </div>
          )}
          <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
            <X className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Main Quiz Area */}
      <main className="flex-grow overflow-y-auto p-8 flex justify-center">
        <div className="max-w-3xl w-full space-y-8">
          {/* Progress Bar */}
          <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent transition-all duration-500" 
              style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}
            ></div>
          </div>

          <div className="panel p-10 space-y-8">
            <h3 className="text-2xl font-bold text-slate-900 leading-tight">
              {currentQuestion.text}
            </h3>

            <div className="grid gap-4">
              {currentQuestion.options.map((option: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(currentQuestionIndex, idx)}
                  className={cn(
                    "flex items-center gap-4 p-5 rounded-2xl border-2 text-left transition-all group",
                    answers[currentQuestionIndex] === idx 
                      ? "bg-accent/5 border-accent text-accent shadow-lg shadow-blue-100/50" 
                      : "bg-white border-slate-100 text-slate-600 hover:border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <div className={cn(
                    "h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                    answers[currentQuestionIndex] === idx ? "border-accent bg-accent text-white" : "border-slate-200 group-hover:border-slate-300"
                  )}>
                    {answers[currentQuestionIndex] === idx && <CheckCircle2 className="h-4 w-4" />}
                  </div>
                  <span className="font-bold text-lg">{option}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4">
            <button
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 font-black rounded-xl hover:bg-slate-50 transition-all text-[10px] uppercase tracking-widest disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {currentQuestionIndex === quiz.questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white font-black rounded-xl hover:bg-slate-800 transition-all text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200"
              >
                Submit Quiz
                <CheckCircle2 className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="flex items-center gap-2 px-8 py-4 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all text-[10px] uppercase tracking-widest shadow-xl shadow-blue-100"
              >
                Next Question
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Footer / Question Map */}
      <footer className="h-20 bg-white border-t border-slate-200 px-8 flex items-center justify-center gap-3 shrink-0">
        {quiz.questions.map((_: any, idx: number) => (
          <button
            key={idx}
            onClick={() => setCurrentQuestionIndex(idx)}
            className={cn(
              "h-8 w-8 rounded-lg text-[10px] font-black transition-all",
              currentQuestionIndex === idx ? "bg-accent text-white shadow-lg shadow-blue-100" :
              answers[idx] !== undefined ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
              "bg-slate-100 text-slate-400 hover:bg-slate-200"
            )}
          >
            {idx + 1}
          </button>
        ))}
      </footer>
    </div>
  );
};

export default QuizAttempt;
