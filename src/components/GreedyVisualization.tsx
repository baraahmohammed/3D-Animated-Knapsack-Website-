import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Play, RotateCcw, Pause, FastForward, Rewind, Volume2, VolumeX } from 'lucide-react';
import { Package } from 'lucide-react';
import { KnapsackConfig } from './KnapsackSetupPage';

interface GreedyVisualizationProps {
  config: KnapsackConfig;
  onNext: () => void;
  onPrev: () => void;
}

export function GreedyVisualization({ config, onNext, onPrev }: GreedyVisualizationProps) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(2000); // milliseconds
  const [currentWeight, setCurrentWeight] = useState(0);
  const [currentValue, setCurrentValue] = useState(0);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const [sortedItems, setSortedItems] = useState(config.items.map(item => ({
    ...item,
    ratio: item.value / item.weight
  })).sort((a, b) => b.ratio - a.ratio));

  const steps = [
    "Initialize: Calculate value/weight ratio for each item",
    "Sort items by ratio in descending order",
    ...sortedItems.flatMap((item, idx) => [
      `Try to add Item ${item.id} (ratio: ${item.ratio.toFixed(2)})`,
      `Processing Item ${item.id}...`,
    ]),
    "Greedy Algorithm Complete!"
  ];

  useEffect(() => {
    const withRatios = config.items.map(item => ({
      ...item,
      ratio: item.value / item.weight
    })).sort((a, b) => b.ratio - a.ratio);
    setSortedItems(withRatios);
  }, [config]);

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

  const updateVisualization = (currentStep: number) => {
    let weight = 0;
    let value = 0;
    const selected: number[] = [];
    
    const itemsToCheck = Math.floor((currentStep - 2) / 2);
    for (let i = 0; i < itemsToCheck && i < sortedItems.length; i++) {
      if (weight + sortedItems[i].weight <= config.capacity) {
        weight += sortedItems[i].weight;
        value += sortedItems[i].value;
        selected.push(sortedItems[i].id);
      }
    }
    
    setCurrentWeight(weight);
    setCurrentValue(value);
    setSelectedItems(selected);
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
    setCurrentWeight(0);
    setCurrentValue(0);
    setSelectedItems([]);
    setIsPlaying(false);
    setIsPaused(false);
  };

  const changeSpeed = (faster: boolean) => {
    if (faster && speed > 500) {
      setSpeed(speed - 500);
    } else if (!faster && speed < 5000) {
      setSpeed(speed + 500);
    }
  };

  const getItemPosition = (itemId: number) => {
    if (selectedItems.includes(itemId)) return 'selected';
    return 'initial';
  };

  const speakExplanation = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }

      const text = `The Greedy Algorithm for the Knapsack Problem works by selecting items based on their value-to-weight ratio. 
      First, we calculate the ratio for each item by dividing its value by its weight. 
      Then, we sort the items in descending order based on this ratio. 
      Finally, we select items one by one, starting with the highest ratio, 
      adding each item to the knapsack as long as it doesn't exceed the capacity. 
      This approach is fast with O(n log n) time complexity, but it may not always find the optimal solution.`;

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
          <h1 className="text-white mb-2">Greedy Algorithm</h1>
          <p className="text-purple-300">Strategy: Select items by highest value/weight ratio</p>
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
                key={currentWeight}
                initial={{ scale: 1.5, color: '#a855f7' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="text-2xl"
              >
                {currentWeight} kg
              </motion.p>
            </div>
            <div>
              <p className="text-purple-300 mb-2">Total Value</p>
              <motion.p
                key={currentValue}
                initial={{ scale: 1.5, color: '#22c55e' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="text-2xl"
              >
                ${currentValue}
              </motion.p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-white/10 rounded-full h-4 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              initial={{ width: 0 }}
              animate={{ width: `${(currentWeight / config.capacity) * 100}%` }}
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
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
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
            {steps.slice(0, step + 1).map((stepText, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: index === step ? 1 : 0.5, x: 0 }}
                className={`flex items-center gap-3 ${index === step ? 'text-white' : 'text-white/50'}`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                  index === step ? 'bg-purple-500' : 'bg-white/20'
                }`}>
                  {index + 1}
                </div>
                <p className="text-sm">{stepText}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Items Visualization */}
        <div className="mb-8 min-h-[300px]" style={{ perspective: '1000px' }}>
          <div className="grid grid-cols-3 gap-8">
            {sortedItems.map((item, index) => (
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
                    delay: index * 0.2, 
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
                        : 'from-purple-500 to-pink-500'
                    } p-6 rounded-xl shadow-2xl border-2 border-white/30 relative`}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="absolute inset-0 bg-black/20 rounded-xl transform translate-z-[-10px]" />
                    
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <motion.div
                          animate={{ rotateY: [0, 360] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        >
                          <Package className="w-8 h-8 text-white" />
                        </motion.div>
                        <span className="text-white">Item {item.id}</span>
                      </div>
                      
                      <div className="space-y-2 text-white/90">
                        <div className="flex justify-between">
                          <span>Weight:</span>
                          <span>{item.weight} kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Value:</span>
                          <span>${item.value}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/30 pt-2">
                          <span>Ratio:</span>
                          <span>{item.ratio.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {selectedItems.includes(item.id) && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg"
                      >
                        <span>✓</span>
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>

        {/* Current Step Description */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-xl p-6 mb-8 border border-white/20"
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
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full flex items-center gap-2"
          >
            Next
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
