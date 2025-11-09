import React, { useState, useMemo } from 'react';
import type { QuizQuestion } from '../types';
import { TrophyIcon } from './icons/TrophyIcon';

interface QuizProps {
  questions: QuizQuestion[];
  onQuizComplete: (xpEarned: number) => void;
}

type QuizStatus = 'ready' | 'answered' | 'completed';
const XP_PER_CORRECT_ANSWER = 10;

export const Quiz: React.FC<QuizProps> = ({ questions, onQuizComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [status, setStatus] = useState<QuizStatus>('ready');
  const [score, setScore] = useState(0);

  const currentQuestion = useMemo(() => questions[currentQuestionIndex], [questions, currentQuestionIndex]);

  const handleAnswerSelect = (option: string) => {
    if (status === 'ready') {
      setSelectedAnswer(option);
      setStatus('answered');
      if (option === currentQuestion.correctAnswer) {
        setScore(prev => prev + 1);
      }
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setStatus('ready');
    } else {
      const xpEarned = score * XP_PER_CORRECT_ANSWER;
      onQuizComplete(xpEarned);
      setStatus('completed');
    }
  };

  if (!questions || questions.length === 0) {
    return null; // Don't show quiz if none generated
  }

  if (status === 'completed') {
    const xpEarned = score * XP_PER_CORRECT_ANSWER;
    return (
      <div className="bg-onyx p-8 rounded-lg text-center border-2 border-vibrant-cyan">
        <TrophyIcon className="h-16 w-16 mx-auto text-vibrant-cyan" />
        <h2 className="text-2xl font-bold mt-4">Quiz Completed!</h2>
        <p className="text-lg mt-2">Your score: <span className="font-bold text-vibrant-cyan">{score}</span> out of <span className="font-bold">{questions.length}</span></p>
        <p className="text-md mt-1">You earned <span className="font-bold text-vibrant-cyan">{xpEarned} XP</span>!</p>
      </div>
    );
  }

  const getButtonClass = (option: string) => {
    if (status !== 'answered') {
      return 'bg-true-black hover:bg-muted-gray/20';
    }
    const isCorrect = option === currentQuestion.correctAnswer;
    const isSelected = option === selectedAnswer;

    if (isCorrect) return 'bg-green-500/50 border-green-400';
    if (isSelected && !isCorrect) return 'bg-red-500/50 border-red-400';
    return 'bg-true-black';
  };

  return (
    <div className="bg-onyx p-8 rounded-lg border border-muted-gray/50">
      <h2 className="font-serif text-2xl font-bold mb-4">Test Your Knowledge</h2>
      <p className="text-muted-gray mb-6">{`Question ${currentQuestionIndex + 1} of ${questions.length}`}</p>
      <h3 className="text-lg font-semibold mb-6">{currentQuestion.question}</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(option)}
            disabled={status === 'answered'}
            className={`p-4 rounded-lg text-left transition-all duration-300 border border-transparent disabled:cursor-not-allowed ${getButtonClass(option)}`}
          >
            {option}
          </button>
        ))}
      </div>
      
      {status === 'answered' && (
        <div className="mt-6 p-4 rounded-lg bg-true-black animate-fade-in">
          <p className="font-bold">{selectedAnswer === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect.'}</p>
          <p className="mt-2 text-sm text-muted-gray">{currentQuestion.explanation}</p>
          <button onClick={handleNextQuestion} className="mt-4 bg-vibrant-cyan text-true-black font-bold py-2 px-6 rounded-full hover:bg-opacity-80 transition-transform hover:scale-105">
            {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </button>
        </div>
      )}
    </div>
  );
};