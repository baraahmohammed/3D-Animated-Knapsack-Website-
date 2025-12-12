import { useState } from 'react';
import { NavigationBar } from './components/NavigationBar';
import { TitlePage } from './components/TitlePage';
import { KnapsackSetupPage, KnapsackConfig } from './components/KnapsackSetupPage';
import { GreedyVisualization } from './components/GreedyVisualization';
import { DPVisualization } from './components/DPVisualization';
import { PseudocodePage } from './components/PseudocodePage';
import { ComparisonPage } from './components/ComparisonPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState(0);
  const [config, setConfig] = useState<KnapsackConfig>({
    capacity: 50,
    items: [
      { id: 1, weight: 10, value: 60 },
      { id: 2, weight: 20, value: 100 },
      { id: 3, weight: 30, value: 120 },
    ],
  });

  const handleSetupComplete = (newConfig: KnapsackConfig) => {
    setConfig(newConfig);
    setCurrentPage(2);
  };

  const pages = [
    <TitlePage onNext={() => setCurrentPage(1)} />,
    <KnapsackSetupPage onNext={handleSetupComplete} onPrev={() => setCurrentPage(0)} />,
    <GreedyVisualization config={config} onNext={() => setCurrentPage(3)} onPrev={() => setCurrentPage(1)} />,
    <DPVisualization config={config} onNext={() => setCurrentPage(4)} onPrev={() => setCurrentPage(2)} />,
    <PseudocodePage config={config} onNext={() => setCurrentPage(5)} onPrev={() => setCurrentPage(3)} />,
    <ComparisonPage config={config} onPrev={() => setCurrentPage(4)} />
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <NavigationBar currentPage={currentPage} onNavigate={setCurrentPage} />
      {pages[currentPage]}
    </div>
  );
}