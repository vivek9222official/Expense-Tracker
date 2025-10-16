
import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import UploadSection from './components/UploadSection';
import Dashboard from './components/Dashboard';
import Spinner from './components/Spinner';
import { useLocalStorage } from './hooks/useLocalStorage';
import { parseFile } from './services/parserService';
import { categorizeTransactions } from './services/geminiService';
import { analyzeData } from './utils/dataProcessing';
import type { AnalysisResult, Transaction } from './types';
import { ExpenseCategory } from './types';

const App: React.FC = () => {
  const [analysisResult, setAnalysisResult] = useLocalStorage<AnalysisResult | null>('expenseTrackerData', null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      setLoadingMessage('Parsing your bank statement...');
      const parsedTransactions = await parseFile(file);
      
      if (parsedTransactions.length === 0) {
        throw new Error("No transactions found in the file. Please check the file format and content.");
      }

      setLoadingMessage('AI is categorizing transactions...');
      const categorized = await categorizeTransactions(parsedTransactions);

      setLoadingMessage('Analyzing your financial data...');
      const finalAnalysis = analyzeData(categorized);

      setAnalysisResult(finalAnalysis);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAnalysisResult(null); // Clear previous data on error
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [setAnalysisResult]);

  const handleReset = () => {
    setAnalysisResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center text-center h-96">
            <Spinner />
            <p className="mt-4 text-lg font-medium text-slate-600">{loadingMessage}</p>
          </div>
        ) : error ? (
          <div className="text-center p-8 bg-white rounded-xl shadow-md">
            <h3 className="text-2xl font-bold text-red-600">Oops! Something went wrong.</h3>
            <p className="mt-2 text-slate-600">{error}</p>
            <button
              onClick={handleReset}
              className="mt-6 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : analysisResult ? (
          <Dashboard analysisResult={analysisResult} onReset={handleReset} />
        ) : (
          <UploadSection onFileUpload={processFile} />
        )}
      </main>
      <footer className="text-center p-4 text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} Smart Expense Tracker. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
