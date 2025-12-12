import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Play, RotateCcw, Package, Pause, FastForward, Rewind, Volume2, VolumeX } from 'lucide-react';
import { KnapsackConfig } from './KnapsackSetupPage';

interface DPVisualizationProps {
  config: KnapsackConfig;
  onNext: () => void;
  onPrev: () => void;
}

export function DPVisualization({ config, onNext, onPrev }: DPVisualizationProps) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(800); // milliseconds - faster default
  const [dpTable, setDpTable] = useState<number[][]>([]);
  const [currentCell, setCurrentCell] = useState<{row: number, col: number} | null>(null);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [finalValue, setFinalValue] = useState(0);
  const [finalWeight, setFinalWeight] = useState(0);
  const [backtrackPath, setBacktrackPath] = useState<{row: number, col: number}[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [steps, setSteps] = useState<string[]>([]);
  const [currentPhase, setCurrentPhase] = useState<'init' | 'building' | 'complete' | 'backtrack' | 'done'>('init');
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [currentWeight, setCurrentWeight] = useState(0);
  const [comparisonValues, setComparisonValues] = useState<{exclude: number, include: number, result: number} | null>(null);
  const [filledCells, setFilledCells] = useState<Set<string>>(new Set());
  const [completedTable, setCompletedTable] = useState<number[][]>([]);

  // Generate detailed steps for each cell
  const generateDetailedSteps = () => {
    const detailedSteps = ["Initialize DP table with zeros"];
    
    // For each item
    for (let i = 1; i <= config.items.length; i++) {
      const item = config.items[i - 1];
      detailedSteps.push(`Processing Item ${item.id} (Weight: ${item.weight}kg, Value: $${item.value})`);
      
      // For each weight capacity (showing key decision points)
      for (let w = 1; w <= config.capacity; w++) {
        if (item.weight <= w) {
          detailedSteps.push(`At capacity ${w}kg: Item ${item.id} fits! Compare: exclude vs include ($${item.value} + value at ${w - item.weight}kg)`);
        } else {
          detailedSteps.push(`At capacity ${w}kg: Item ${item.id} too heavy (${item.weight}kg > ${w}kg), inherit value from previous row`);
        }
      }
    }
    
    detailedSteps.push(`Table complete! Maximum value: $${finalValue} at capacity ${config.capacity}kg`);
    detailedSteps.push("Starting backtracking to find selected items...");
    
    // Backtracking steps
    for (let i = config.items.length; i > 0; i--) {
      detailedSteps.push(`Checking if Item ${i} was included...`);
    }
    
    detailedSteps.push("Backtracking complete! Optimal solution found.");
    return detailedSteps;
  };

  useEffect(() => {
    initializeDPTable();
    const table = buildDPTable();
    setFinalValue(table[config.items.length][config.capacity]);
    setSteps(generateDetailedSteps());
  }, [config]);

  useEffect(() => {
    if (finalValue > 0) {
      setSteps(generateDetailedSteps());
    }
  }, [finalValue]);

  const initializeDPTable = () => {
    const table = Array(config.items.length + 1).fill(0).map(() => 
      Array(config.capacity + 1).fill(0)
    );
    setDpTable(table);
  };

  useEffect(() => {
    if (isPlaying && !isPaused && step < steps.length - 1) {
      const timer = setTimeout(() => {
        setStep(step + 1);
        updateVisualization(step + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else if (step >= steps.length - 1) {
      setIsPlaying(false);
    }
  }, [isPlaying, isPaused, step, speed]);

  // Build table progressively based on current step
  const updateVisualization = (currentStep: number) => {
    // Step 0: Initialize table
    if (currentStep === 0) {
      const emptyTable = Array(config.items.length + 1).fill(0).map(() => 
        Array(config.capacity + 1).fill(0)
      );
      setDpTable(emptyTable);
      setFilledCells(new Set(['0-0'])); // Mark first cell as filled
      setCurrentCell(null);
      setComparisonValues(null);
      setCurrentPhase('init');
      setSelectedItems([]);
      setBacktrackPath([]);
      return;
    }

    // Calculate which cell we're at based on step
    const buildingSteps = config.items.length * (config.capacity + 1) + config.items.length;
    const backtrackStart = buildingSteps + 2;
    
    if (currentStep > 0 && currentStep <= buildingSteps) {
      setCurrentPhase('building');
      
      // Find current item and weight from step
      let stepCounter = 1;
      let foundCell = false;
      
      for (let i = 1; i <= config.items.length && !foundCell; i++) {
        const item = config.items[i - 1];
        
        // Skip the "Processing Item X" step
        if (currentStep === stepCounter) {
          setCurrentItemIndex(i - 1);
          setCurrentCell(null);
          setComparisonValues(null);
          return;
        }
        stepCounter++;
        
        // Process each weight for this item
        for (let w = 1; w <= config.capacity && !foundCell; w++) {
          if (currentStep === stepCounter) {
            foundCell = true;
            
            // Build table up to this cell
            const newTable = Array(config.items.length + 1).fill(0).map(() => 
              Array(config.capacity + 1).fill(0)
            );
            
            // Fill all previous cells
            for (let pi = 1; pi <= i; pi++) {
              for (let pw = 0; pw <= config.capacity; pw++) {
                const prevItem = config.items[pi - 1];
                
                // Don't process cells beyond current if on current item
                if (pi === i && pw > w) break;
                
                if (prevItem.weight <= pw) {
                  const excludeValue = newTable[pi - 1][pw];
                  const includeValue = newTable[pi - 1][pw - prevItem.weight] + prevItem.value;
                  newTable[pi][pw] = Math.max(excludeValue, includeValue);
                  
                  // Set comparison values for current cell
                  if (pi === i && pw === w) {
                    setComparisonValues({
                      exclude: excludeValue,
                      include: includeValue,
                      result: newTable[pi][pw]
                    });
                  }
                } else {
                  newTable[pi][pw] = newTable[pi - 1][pw];
                  
                  // Set comparison values for current cell
                  if (pi === i && pw === w) {
                    setComparisonValues({
                      exclude: newTable[pi - 1][pw],
                      include: 0,
                      result: newTable[pi][pw]
                    });
                  }
                }
              }
            }
            
            setDpTable(newTable);
            setCurrentCell({ row: i, col: w });
            setCurrentWeight(w);
            setCurrentItemIndex(i - 1);
            
            // Track filled cells
            const newFilled = new Set(filledCells);
            newFilled.add(`${i}-${w}`);
            setFilledCells(newFilled);
          }
          stepCounter++;
        }
      }
    } else if (currentStep === backtrackStart - 1) {
      // Table building complete
      setCurrentPhase('complete');
      const table = buildCompleteDPTable();
      setDpTable(table);
      setFinalValue(table[config.items.length][config.capacity]);
      setCurrentCell({ row: config.items.length, col: config.capacity });
      setComparisonValues(null);
    } else if (currentStep === backtrackStart) {
      // Start backtracking
      setCurrentPhase('backtrack');
      const table = dpTable.length > 0 && dpTable[0].length > 0 ? dpTable : buildCompleteDPTable();
      setDpTable(table);
      
      // Immediately calculate selected items
      const selected: number[] = [];
      const path: {row: number, col: number}[] = [];
      let w = config.capacity;
      
      path.push({ row: config.items.length, col: w });
      
      for (let i = config.items.length; i > 0 && w > 0; i--) {
        if (table[i][w] !== table[i - 1][w]) {
          selected.push(config.items[i - 1].id);
          w -= config.items[i - 1].weight;
          path.push({ row: i - 1, col: w });
        } else {
          path.push({ row: i - 1, col: w });
        }
      }
      
      setSelectedItems(selected);
      setBacktrackPath([path[0]]);
      setCurrentCell({ row: config.items.length, col: config.capacity });
      
      // Calculate final weight
      let totalWeight = 0;
      selected.forEach(itemId => {
        const item = config.items.find(it => it.id === itemId);
        if (item) totalWeight += item.weight;
      });
      setFinalWeight(totalWeight);
    } else if (currentStep > backtrackStart && currentStep < steps.length - 1) {
      // Continue backtracking animation - show path step by step
      setCurrentPhase('backtrack');
      const backtrackStepIndex = currentStep - backtrackStart - 1;
      
      // Build complete path
      const table = dpTable;
      const path: {row: number, col: number}[] = [];
      let w = config.capacity;
      
      path.push({ row: config.items.length, col: w });
      
      for (let i = config.items.length; i > 0 && w > 0; i--) {
        if (table[i][w] !== table[i - 1][w]) {
          w -= config.items[i - 1].weight;
          path.push({ row: i - 1, col: w });
        } else {
          path.push({ row: i - 1, col: w });
        }
      }
      
      // Show path up to current backtrack step
      const pathToShow = path.slice(0, Math.min(backtrackStepIndex + 2, path.length));
      setBacktrackPath(pathToShow);
      
      if (pathToShow.length > 0) {
        setCurrentCell(pathToShow[pathToShow.length - 1]);
      }
    } else if (currentStep === steps.length - 1) {
      // Done - make sure all selected items are highlighted
      setCurrentPhase('done');
      const table = dpTable.length > 0 && dpTable[0].length > 0 ? dpTable : buildCompleteDPTable();
      
      // Final backtrack to ensure all items are selected
      const selected: number[] = [];
      const path: {row: number, col: number}[] = [];
      let w = config.capacity;
      
      path.push({ row: config.items.length, col: w });
      
      for (let i = config.items.length; i > 0 && w > 0; i--) {
        if (table[i][w] !== table[i - 1][w]) {
          selected.push(config.items[i - 1].id);
          w -= config.items[i - 1].weight;
          path.push({ row: i - 1, col: w });
        } else {
          path.push({ row: i - 1, col: w });
        }
      }
      
      setSelectedItems(selected);
      setBacktrackPath(path);
      setCurrentCell(null);
      
      // Calculate final weight
      let totalWeight = 0;
      selected.forEach(itemId => {
        const item = config.items.find(it => it.id === itemId);
        if (item) totalWeight += item.weight;
      });
      setFinalWeight(totalWeight);
    }
  };

  const buildCompleteDPTable = () => {
    const table = Array(config.items.length + 1).fill(0).map(() => 
      Array(config.capacity + 1).fill(0)
    );

    for (let i = 1; i <= config.items.length; i++) {
      for (let w = 0; w <= config.capacity; w++) {
        const item = config.items[i - 1];
        if (item.weight <= w) {
          table[i][w] = Math.max(
            table[i - 1][w],
            table[i - 1][w - item.weight] + item.value
          );
        } else {
          table[i][w] = table[i - 1][w];
        }
      }
    }

    setCompletedTable(table);
    return table;
  };

  const buildDPTable = () => {
    const table = Array(config.items.length + 1).fill(0).map(() => 
      Array(config.capacity + 1).fill(0)
    );

    for (let i = 1; i <= config.items.length; i++) {
      for (let w = 0; w <= config.capacity; w++) {
        const item = config.items[i - 1];
        if (item.weight <= w) {
          table[i][w] = Math.max(
            table[i - 1][w],
            table[i - 1][w - item.weight] + item.value
          );
        } else {
          table[i][w] = table[i - 1][w];
        }
      }
    }

    setDpTable(table);
    setFinalValue(table[config.items.length][config.capacity]);
    return table;
  };

  const handlePlay = () => {
    if (step >= steps.length - 1) {
      handleReset();
    }
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleReset = () => {
    setStep(0);
    setSelectedItems([]);
    setCurrentCell(null);
    setFinalValue(0);
    setFinalWeight(0);
    setBacktrackPath([]);
    initializeDPTable();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const changeSpeed = (faster: boolean) => {
    if (faster && speed > 200) {
      setSpeed(speed - 200);
    } else if (!faster && speed < 3000) {
      setSpeed(speed + 200);
    }
  };

  const getItemPosition = (itemId: number) => {
    if (selectedItems.includes(itemId)) return 'selected';
    if (step >= 3 + config.items.length && !selectedItems.includes(itemId)) return 'rejected';
    return 'initial';
  };

  const isInBacktrackPath = (row: number, col: number) => {
    return backtrackPath.some(cell => cell.row === row && cell.col === col);
  };

  const speakExplanation = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }

      const text = `Dynamic Programming solves the Knapsack Problem by building a memoization table. 
      We create a 2D table where rows represent items and columns represent weight capacities. 
      For each cell, we decide whether to include the current item or not by comparing two options: 
      the value without the item, or the value with the item plus the best value from remaining capacity. 
      We take the maximum of these two options. 
      After filling the table, we backtrack from the final cell to find which items were selected. 
      This approach guarantees the optimal solution with time complexity O(n times W) and space complexity O(n times W).`;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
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

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-white mb-2">Dynamic Programming</h1>
          <p className="text-purple-300">Strategy: Build optimal solution using memoization table</p>
        </motion.div>

        {/* Info Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-white/20"
        >
          <div className="grid grid-cols-3 gap-6 text-center mb-6">
            <div>
              <p className="text-purple-300 mb-2">Capacity</p>
              <p className="text-white text-2xl">{config.capacity} kg</p>
            </div>
            <div>
              <p className="text-purple-300 mb-2">Current Weight</p>
              <motion.p
                key={finalWeight}
                initial={{ scale: 1.5, color: '#a855f7' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="text-2xl"
              >
                {finalWeight} kg
              </motion.p>
            </div>
            <div>
              <p className="text-purple-300 mb-2">Optimal Value</p>
              <motion.p
                key={finalValue}
                initial={{ scale: 1.5, color: '#22c55e' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="text-2xl"
              >
                ${finalValue}
              </motion.p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-white/10 rounded-full h-4 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
              initial={{ width: 0 }}
              animate={{ width: `${(finalWeight / config.capacity) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/5 backdrop-blur-lg rounded-xl p-4 mb-6 border border-white/20"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex gap-2">
              <motion.button
                onClick={handlePlay}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={isPlaying && !isPaused}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
              >
                <Play className="w-4 h-4" />
                {step >= steps.length - 1 ? 'Replay' : 'Play'}
              </motion.button>

              <motion.button
                onClick={handlePause}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!isPlaying}
                className="bg-white/10 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-white/20 disabled:opacity-50"
              >
                <Pause className="w-4 h-4" />
                {isPaused ? 'Resume' : 'Pause'}
              </motion.button>

              <motion.button
                onClick={handleReset}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white/10 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-white/20"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </motion.button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-white/70 text-sm">Speed:</span>
              <motion.button
                onClick={() => changeSpeed(false)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white/10 text-white p-2 rounded-lg border border-white/20"
              >
                <Rewind className="w-4 h-4" />
              </motion.button>
              <span className="text-white text-sm">{((5000 - speed) / 500 + 1).toFixed(0)}x</span>
              <motion.button
                onClick={() => changeSpeed(true)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white/10 text-white p-2 rounded-lg border border-white/20"
              >
                <FastForward className="w-4 h-4" />
              </motion.button>
            </div>

            <motion.button
              onClick={speakExplanation}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`${
                isSpeaking 
                  ? 'bg-gradient-to-r from-red-500 to-rose-600' 
                  : 'bg-gradient-to-r from-blue-500 to-cyan-500'
              } text-white px-4 py-2 rounded-lg flex items-center gap-2`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {isSpeaking ? 'Stop' : 'Explain'}
            </motion.button>
          </div>
        </motion.div>

        {/* All Steps History */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 bg-white/5 backdrop-blur-lg rounded-xl p-4 border border-white/20 max-h-40 overflow-y-auto"
        >
          <h3 className="text-white mb-3">Execution Steps:</h3>
          <div className="space-y-2">
            {steps.slice(Math.max(0, step - 5), step + 1).map((stepText, index) => {
              const actualIndex = Math.max(0, step - 5) + index;
              return (
                <motion.div
                  key={actualIndex}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: actualIndex === step ? 1 : 0.5, x: 0 }}
                  className={`flex items-center gap-3 ${actualIndex === step ? 'text-white' : 'text-white/50'}`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    actualIndex === step ? 'bg-blue-500' : 'bg-white/20'
                  }`}>
                    {actualIndex + 1}
                  </div>
                  <p className="text-sm">{stepText}</p>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-2 text-center text-white/50 text-xs">
            Showing steps {Math.max(1, step - 4)} to {step + 1} of {steps.length}
          </div>
        </motion.div>

        {/* Visual Decision Box - Show comparison when processing cells */}
        {step > 0 && step < steps.length - config.items.length - 2 && steps[step].includes('At capacity') && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="mb-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-6 border-2 border-purple-500/50 shadow-2xl"
          >
            <h3 className="text-white mb-4 flex items-center gap-2">
              <span className="text-2xl">🔍</span>
              Decision Making Process
            </h3>
            
            {steps[step].includes('fits') ? (
              <div className="space-y-4">
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-green-300 mb-2">✅ Item Fits in Knapsack!</p>
                  <p className="text-white/90 text-sm">{steps[step]}</p>
                </div>
                
                {comparisonValues && (
                  <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
                    <p className="text-cyan-300 mb-3 text-center">📊 Comparison Values:</p>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-red-500/20 border border-red-500/40 rounded-lg p-3">
                        <p className="text-red-300 text-xs mb-1">Exclude</p>
                        <p className="text-white text-xl">${comparisonValues.exclude}</p>
                      </div>
                      <div className="bg-green-500/20 border border-green-500/40 rounded-lg p-3">
                        <p className="text-green-300 text-xs mb-1">Include</p>
                        <p className="text-white text-xl">${comparisonValues.include}</p>
                      </div>
                      <div className="bg-yellow-500/20 border border-yellow-500/40 rounded-lg p-3">
                        <p className="text-yellow-300 text-xs mb-1">Max</p>
                        <p className="text-white text-xl">${comparisonValues.result}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="bg-red-500/20 border border-red-500/40 rounded-xl p-4"
                  >
                    <p className="text-red-300 mb-2">Option 1: Exclude Item</p>
                    <p className="text-white text-sm">Keep previous value from row above</p>
                    {comparisonValues && (
                      <p className="text-red-200 text-xs mt-2">Value = ${comparisonValues.exclude}</p>
                    )}
                  </motion.div>
                  
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="bg-green-500/20 border border-green-500/40 rounded-xl p-4"
                  >
                    <p className="text-green-300 mb-2">Option 2: Include Item</p>
                    <p className="text-white text-sm">Add item value + best remaining capacity</p>
                    {comparisonValues && (
                      <p className="text-green-200 text-xs mt-2">Value = ${comparisonValues.include}</p>
                    )}
                  </motion.div>
                </div>
                
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="bg-yellow-500/20 border border-yellow-500/40 rounded-xl p-4 text-center"
                >
                  <p className="text-yellow-300">⚡ Taking MAXIMUM of both options</p>
                  {comparisonValues && (
                    <p className="text-white mt-2">max(${comparisonValues.exclude}, ${comparisonValues.include}) = ${comparisonValues.result}</p>
                  )}
                </motion.div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-red-300 mb-2">❌ Item Too Heavy!</p>
                  <p className="text-white/90 text-sm">{steps[step]}</p>
                </div>
                {comparisonValues && (
                  <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4 text-center">
                    <p className="text-cyan-300 mb-2">📊 Cell Value:</p>
                    <p className="text-white text-2xl">${comparisonValues.result}</p>
                    <p className="text-white/70 text-xs mt-1">(Inherited from previous row)</p>
                  </div>
                )}
                <div className="bg-blue-500/20 border border-blue-500/40 rounded-lg p-3">
                  <p className="text-blue-300 text-sm">→ Inheriting value from previous row (without this item)</p>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Progress Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 bg-white/5 backdrop-blur-lg rounded-xl p-4 border border-white/20"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-white text-sm">Overall Progress</h3>
            <span className="text-purple-300 text-sm">
              {Math.round((step / steps.length) * 100)}% Complete
            </span>
          </div>
          <div className="bg-white/10 rounded-full h-3 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500"
              initial={{ width: 0 }}
              animate={{ width: `${(step / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          
          {/* Phase Indicators */}
          <div className="grid grid-cols-4 gap-2 mt-4">
            <div className={`text-center p-2 rounded-lg ${step === 0 ? 'bg-blue-500/30 border border-blue-500' : 'bg-white/5'}`}>
              <p className="text-xs text-white/70">Init</p>
            </div>
            <div className={`text-center p-2 rounded-lg ${step > 0 && step <= config.items.length * (config.capacity + 1) + config.items.length ? 'bg-purple-500/30 border border-purple-500' : 'bg-white/5'}`}>
              <p className="text-xs text-white/70">Building</p>
            </div>
            <div className={`text-center p-2 rounded-lg ${step > config.items.length * (config.capacity + 1) + config.items.length && step < steps.length - 1 ? 'bg-green-500/30 border border-green-500' : 'bg-white/5'}`}>
              <p className="text-xs text-white/70">Backtrack</p>
            </div>
            <div className={`text-center p-2 rounded-lg ${step === steps.length - 1 ? 'bg-cyan-500/30 border border-cyan-500' : 'bg-white/5'}`}>
              <p className="text-xs text-white/70">Done</p>
            </div>
          </div>
        </motion.div>

        {/* DP Table Visualization */}
        {step >= 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/20 overflow-x-auto"
          >
            <h3 className="text-white mb-4">DP Memoization Table</h3>
            <div className="inline-block" style={{ perspective: '1000px' }}>
              <table className="border-collapse">
                <thead>
                  <tr>
                    <th className="border border-white/20 px-3 py-2 text-purple-300 text-sm">Item/Weight</th>
                    {[...Array(Math.min(11, config.capacity + 1))].map((_, w) => (
                      <th key={w} className="border border-white/20 px-2 py-2 text-purple-300 text-xs">
                        {Math.floor(w * config.capacity / 10)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dpTable.slice(0, config.items.length + 1).map((row, i) => (
                    <motion.tr
                      key={i}
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <td className="border border-white/20 px-3 py-2 text-white text-sm">
                        {i === 0 ? '∅' : `Item ${i}`}
                      </td>
                      {row.filter((_, w) => w % Math.max(1, Math.floor(config.capacity / 10)) === 0).slice(0, 11).map((value, w) => {
                        const actualCol = w * Math.max(1, Math.floor(config.capacity / 10));
                        const isHighlighted = currentCell?.row === i && currentCell?.col === actualCol;
                        const isInPath = isInBacktrackPath(i, actualCol);
                        const isMaxValue = i === config.items.length && actualCol === config.capacity && step >= 2 + config.items.length;
                        
                        return (
                          <motion.td
                            key={w}
                            className={`border border-white/20 px-2 py-2 text-center text-sm ${
                              isHighlighted
                                ? 'bg-yellow-500/70 text-white'
                                : isInPath
                                ? 'bg-green-500/40 text-white'
                                : isMaxValue
                                ? 'bg-cyan-500/50 text-white'
                                : 'text-white/70'
                            }`}
                            animate={{
                              scale: isHighlighted ? 1.3 : isInPath ? 1.15 : 1,
                              backgroundColor: isHighlighted
                                ? 'rgba(234, 179, 8, 0.7)'
                                : isInPath
                                ? 'rgba(34, 197, 94, 0.4)'
                                : isMaxValue
                                ? 'rgba(6, 182, 212, 0.5)'
                                : 'transparent'
                            }}
                            transition={{ duration: 0.3 }}
                          >
                            {value}
                          </motion.td>
                        );
                      })}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-purple-300 text-xs mt-3">
              {step >= 3 + config.items.length && '🔍 Green cells show the backtracking path to find selected items'}
            </p>
          </motion.div>
        )}

        {/* Items Visualization - Show ALL items */}
        <div className="mb-6" style={{ perspective: '1000px' }}>
          <h3 className="text-white mb-4">
            Items: {selectedItems.length} selected of {config.items.length} total
          </h3>
          <div className={`grid gap-3 ${
            config.items.length <= 3 ? 'grid-cols-3' : 
            config.items.length <= 4 ? 'grid-cols-4' : 
            config.items.length <= 6 ? 'grid-cols-3 md:grid-cols-6' : 
            config.items.length <= 8 ? 'grid-cols-4 md:grid-cols-8' : 
            'grid-cols-5 md:grid-cols-5'
          }`}>
            {config.items.map((item, index) => (
              <div key={item.id} className="relative">
                <motion.div
                  initial={{ opacity: 0, scale: 0, rotateX: -90 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1, 
                    rotateX: 0,
                    y: getItemPosition(item.id) === 'selected' ? -20 : 0,
                    rotateY: getItemPosition(item.id) === 'selected' ? 360 : 0
                  }}
                  transition={{ 
                    delay: index * 0.05, 
                    duration: 0.8, 
                    type: "spring",
                    stiffness: 100
                  }}
                  className="relative"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <motion.div
                    whileHover={{ scale: 1.05, rotateY: 15, rotateX: 10 }}
                    className={`bg-gradient-to-br ${
                      getItemPosition(item.id) === 'selected' 
                        ? 'from-green-500 to-emerald-600' 
                        : getItemPosition(item.id) === 'rejected'
                        ? 'from-red-500/50 to-rose-600/50'
                        : 'from-blue-500 to-cyan-500'
                    } p-3 rounded-xl shadow-2xl border-2 border-white/30 relative`}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="absolute inset-0 bg-black/20 rounded-xl transform translate-z-[-10px]" />
                    
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-2">
                        <motion.div
                          animate={{ rotateY: [0, 360] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        >
                          <Package className="w-5 h-5 text-white" />
                        </motion.div>
                        <span className="text-white text-xs">#{item.id}</span>
                      </div>
                      
                      <div className="space-y-1 text-white/90 text-xs">
                        <div className="flex justify-between">
                          <span>W:</span>
                          <span>{item.weight}kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span>V:</span>
                          <span>${item.value}</span>
                        </div>
                      </div>
                    </div>

                    {selectedItems.includes(item.id) && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg text-xs"
                      >
                        <span>✓</span>
                      </motion.div>
                    )}
                    
                    {getItemPosition(item.id) === 'rejected' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg text-xs text-white"
                      >
                        <span>✗</span>
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              </div>
            ))}
          </div>
          
          {/* Selected Items Summary */}
          {selectedItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 bg-green-500/20 border border-green-500/40 rounded-xl p-4"
            >
              <h4 className="text-green-300 mb-2">Selected Items:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedItems.map(itemId => {
                  const item = config.items.find(it => it.id === itemId);
                  return item ? (
                    <div key={itemId} className="bg-green-500/30 px-3 py-1 rounded-lg text-white text-sm">
                      Item {item.id} (W:{item.weight}kg, V:${item.value})
                    </div>
                  ) : null;
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* Current Step Description */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-lg rounded-xl p-6 mb-8 border border-white/20"
        >
          <div className="flex items-center gap-4">
            <div className="bg-white/20 rounded-full w-12 h-12 flex items-center justify-center text-white">
              {step + 1}
            </div>
            <p className="text-white text-lg">Current: {steps[step]}</p>
          </div>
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
            onClick={onNext}
            whileHover={{ scale: 1.05, x: 5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-full flex items-center gap-2"
          >
            Next
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
