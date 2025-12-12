import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { KnapsackConfig } from './KnapsackSetupPage';

interface ComparisonPageProps {
  config: KnapsackConfig;
  onPrev: () => void;
}

export function ComparisonPage({ config, onPrev }: ComparisonPageProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highlightedRow, setHighlightedRow] = useState(-1);

  // Calculate Greedy result (0/1 logic)
  const greedyResult = useMemo(() => {
    const items = config.items.map((item, index) => ({
      ...item,
      ratio: item.weight > 0 ? item.value / item.weight : 0,
      originalIndex: index
    }));
    
    // Sort by ratio descending
    items.sort((a, b) => b.ratio - a.ratio);
    
    let totalValue = 0;
    let totalWeight = 0;
    const selectedItems: number[] = [];
    
    items.forEach(item => {
      if (totalWeight + item.weight <= config.capacity) {
        selectedItems.push(item.id);
        totalWeight += item.weight;
        totalValue += item.value;
      }
    });
    
    return { totalValue, totalWeight, selectedItems };
  }, [config]);

  // Calculate DP result
  const dpResult = useMemo(() => {
    const n = config.items.length;
    const weights = config.items.map(item => item.weight);
    const values = config.items.map(item => item.value);
    
    // Create DP table
    const K: number[][] = Array(n + 1).fill(0).map(() => 
      Array(config.capacity + 1).fill(0)
    );
    
    // Build table
    for (let i = 1; i <= n; i++) {
      for (let w = 0; w <= config.capacity; w++) {
        if (weights[i-1] <= w) {
          K[i][w] = Math.max(
            K[i-1][w],
            K[i-1][w - weights[i-1]] + values[i-1]
          );
        } else {
          K[i][w] = K[i-1][w];
        }
      }
    }
    
    const totalValue = K[n][config.capacity];
    
    // Backtrack to find items
    const selectedItems: number[] = [];
    let w = config.capacity;
    let totalWeight = 0;
    
    for (let i = n; i > 0; i--) {
      if (K[i][w] !== K[i-1][w]) {
        selectedItems.push(config.items[i-1].id);
        totalWeight += weights[i-1];
        w -= weights[i-1];
      }
    }
    
    return { totalValue, totalWeight, selectedItems };
  }, [config]);

  // Calculate percentage difference
  const percentageDiff = useMemo(() => {
    if (greedyResult.totalValue === 0) return 0;
    return ((dpResult.totalValue - greedyResult.totalValue) / greedyResult.totalValue * 100).toFixed(1);
  }, [greedyResult, dpResult]);

  const comparisonData = [
    {
      metric: 'Algorithm Type',
      greedy: 'Heuristic (Local Optimal)',
      dp: 'Exact (Global Optimal)',
    },
    {
      metric: 'Time Complexity',
      greedy: 'O(n log n)',
      dp: 'O(n × W)',
    },
    {
      metric: 'Space Complexity',
      greedy: 'O(1)',
      dp: 'O(n × W)',
    },
    {
      metric: 'Solution Quality',
      greedy: 'Approximation',
      dp: 'Optimal',
    },
    {
      metric: 'Result (Value)',
      greedy: `$${greedyResult.totalValue}`,
      dp: `$${dpResult.totalValue}`,
    },
    {
      metric: 'Result (Weight)',
      greedy: `${greedyResult.totalWeight} kg`,
      dp: `${dpResult.totalWeight} kg`,
    },
    {
      metric: 'Items Selected',
      greedy: greedyResult.selectedItems.sort((a, b) => a - b).map(id => `Item ${id}`).join(', '),
      dp: dpResult.selectedItems.sort((a, b) => a - b).map(id => `Item ${id}`).join(', '),
    },
    {
      metric: 'Best Use Case',
      greedy: 'When speed matters more than optimality',
      dp: 'When optimal solution is required',
    },
  ];

  const explanationText = `Let me explain the comparison between the Greedy and Dynamic Programming approaches for the Knapsack Problem.
  
  The Greedy Algorithm uses a heuristic approach, selecting items based on the highest value-to-weight ratio. It has a time complexity of O(n log n) and requires only O(1) space, making it very fast and memory-efficient. However, it only provides an approximation and may not find the optimal solution. In this example, the greedy approach selected ${greedyResult.selectedItems.sort((a, b) => a - b).map(id => `Item ${id}`).join(' and ')}, achieving a total value of ${greedyResult.totalValue} dollars with a weight of ${greedyResult.totalWeight} kilograms.
  
  On the other hand, Dynamic Programming guarantees the global optimal solution by building a memoization table. It has a time complexity of O(n times W) and space complexity of O(n times W), where W is the knapsack capacity. While it requires more computational resources, it always finds the best solution. In this example, dynamic programming selected ${dpResult.selectedItems.sort((a, b) => a - b).map(id => `Item ${id}`).join(' and ')}, achieving the optimal value of ${dpResult.totalValue} dollars with a total weight of ${dpResult.totalWeight} kilograms.
  
  ${dpResult.totalValue > greedyResult.totalValue 
    ? `The key difference in this example is significant: Dynamic Programming achieved ${percentageDiff}% better value than the Greedy approach.` 
    : 'In this particular case, both algorithms achieved the same result.'} The Greedy algorithm is best suited when speed matters more than finding the perfect solution, while Dynamic Programming should be used when the optimal solution is absolutely required.
  
  This demonstrates that choosing the right algorithm depends on your specific requirements: speed versus optimality.`;

  const speakText = () => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      if (isSpeaking) {
        setIsSpeaking(false);
        setHighlightedRow(-1);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(explanationText);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        setHighlightedRow(-1);
      };

      // Highlight rows as they're being discussed
      const rows = [0, 1, 2, 3, 4, 5, 6, 7];
      let currentRow = 0;
      const interval = setInterval(() => {
        if (currentRow < rows.length) {
          setHighlightedRow(rows[currentRow]);
          currentRow++;
        } else {
          clearInterval(interval);
        }
      }, 5000);

      utterance.onend = () => {
        setIsSpeaking(false);
        setHighlightedRow(-1);
        clearInterval(interval);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech is not supported in your browser.');
    }
  };

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="min-h-screen pt-20 pb-8 px-8 relative overflow-hidden">
      {/* Animated background */}
      <motion.div
        className="absolute inset-0 opacity-10"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%'],
        }}
        transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
        style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-white mb-2">Algorithm Comparison</h1>
          <p className="text-purple-300">Greedy vs Dynamic Programming Analysis</p>
        </motion.div>

        {/* Winner Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotateX: -90 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0 }}
          transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
          className={`bg-gradient-to-r ${
            dpResult.totalValue > greedyResult.totalValue
              ? 'from-cyan-500 to-blue-600'
              : 'from-yellow-500 to-orange-600'
          } rounded-2xl p-8 mb-8 text-center shadow-2xl`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-4"
          >
            <span className="text-6xl">
              {dpResult.totalValue > greedyResult.totalValue ? '🏆' : '🤝'}
            </span>
          </motion.div>
          <h2 className="text-white mb-2">
            {dpResult.totalValue > greedyResult.totalValue 
              ? 'Optimal Solution Winner' 
              : 'Equal Results!'}
          </h2>
          <p className="text-white/90 text-xl">Dynamic Programming: ${dpResult.totalValue}</p>
          {dpResult.totalValue > greedyResult.totalValue ? (
            <p className="text-white/70 mt-2">
              {percentageDiff}% better than Greedy (${greedyResult.totalValue})
            </p>
          ) : (
            <p className="text-white/70 mt-2">
              Both algorithms achieved the same result (${greedyResult.totalValue})
            </p>
          )}
        </motion.div>

        {/* Comparison Table */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-white/20 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="px-6 py-4 text-left text-purple-300">Metric</th>
                  <th className="px-6 py-4 text-left text-pink-300">Greedy Algorithm</th>
                  <th className="px-6 py-4 text-left text-cyan-300">Dynamic Programming</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ 
                      opacity: 1, 
                      x: 0,
                      backgroundColor: highlightedRow === index 
                        ? 'rgba(168, 85, 247, 0.2)' 
                        : 'transparent'
                    }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="border-b border-white/10"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <td className="px-6 py-4 text-white">{row.metric}</td>
                    <td className="px-6 py-4 text-pink-200">{row.greedy}</td>
                    <td className="px-6 py-4 text-cyan-200">{row.dp}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* AI Voice Controls */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
          className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-8 mb-8 border border-white/20"
        >
          <div className="text-center">
            <h3 className="text-white mb-4">AI Voice Explanation</h3>
            <p className="text-purple-200 mb-6">Click to hear a detailed analysis of the comparison</p>
            
            <div className="flex justify-center gap-4">
              <motion.button
                onClick={speakText}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`${
                  isSpeaking 
                    ? 'bg-gradient-to-r from-red-500 to-rose-600' 
                    : 'bg-gradient-to-r from-purple-500 to-pink-500'
                } text-white px-8 py-4 rounded-full flex items-center gap-3 shadow-lg`}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-6 h-6" />
                    Stop Explanation
                  </>
                ) : (
                  <>
                    <Volume2 className="w-6 h-6" />
                    Start AI Explanation
                  </>
                )}
              </motion.button>
            </div>

            {isSpeaking && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                <div className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="w-3 h-3 bg-purple-400 rounded-full"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                    className="w-3 h-3 bg-pink-400 rounded-full"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                    className="w-3 h-3 bg-purple-400 rounded-full"
                  />
                </div>
                <p className="text-purple-300 mt-2">AI is speaking...</p>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Key Insights */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="grid md:grid-cols-2 gap-6 mb-8"
        >
          <motion.div
            whileHover={{ scale: 1.03, rotateY: 5 }}
            className="bg-gradient-to-br from-pink-500/20 to-rose-500/20 backdrop-blur-lg rounded-xl p-6 border border-white/20"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <h3 className="text-white mb-3">⚡ Greedy Advantage</h3>
            <p className="text-purple-200">
              Fast execution with minimal memory usage. Perfect for large datasets where an approximate solution is acceptable and speed is critical.
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03, rotateY: -5 }}
            className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 backdrop-blur-lg rounded-xl p-6 border border-white/20"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <h3 className="text-white mb-3">🎯 DP Advantage</h3>
            <p className="text-purple-200">
              Guarantees the optimal solution by exploring all possibilities systematically. Essential when the best possible result is non-negotiable.
            </p>
          </motion.div>
        </motion.div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <motion.button
            onClick={onPrev}
            whileHover={{ scale: 1.05, x: -5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/10 backdrop-blur-lg text-white px-6 py-3 rounded-full flex items-center gap-2 border border-white/20"
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </motion.button>

          <motion.button
            onClick={() => window.location.reload()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Restart Presentation
          </motion.button>
        </div>
      </div>
    </div>
  );
}