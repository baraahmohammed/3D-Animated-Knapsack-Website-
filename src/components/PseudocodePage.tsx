import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Code2, Play, Terminal } from 'lucide-react';
import { KnapsackConfig } from './KnapsackSetupPage';

interface PseudocodePageProps {
  config: KnapsackConfig;
  onNext: () => void;
  onPrev: () => void;
}

export function PseudocodePage({ config, onNext, onPrev }: PseudocodePageProps) {
  const [greedyOutput, setGreedyOutput] = useState<string>('');
  const [dpOutput, setDpOutput] = useState<string>('');
  const [isRunningGreedy, setIsRunningGreedy] = useState(false);
  const [isRunningDP, setIsRunningDP] = useState(false);

  const greedyPythonCode = `class Item:
    def __init__(self, value, weight, index):
        self.value = value
        self.weight = weight
        self.index = index
        self.ratio = value / weight if weight > 0 else 0

def knapsack_0_1_greedy(capacity, items):
    """
    Solves 0/1 Knapsack using Greedy Strategy.
    Strategy: Sort by Value/Weight ratio, take whole items only.
    """
    items.sort(key=lambda x: x.ratio, reverse=True)
    
    total_value = 0.0
    current_capacity = capacity
    
    print("\\n--- Items Selected (0/1 Logic) ---")
    
    for item in items:
        if current_capacity == 0:
            break
        
        if item.weight <= current_capacity:
            current_capacity -= item.weight
            total_value += item.value
            print(f"Item {item.index + 1}: Taken 100% ")
            print(f"  (Value: {item.value}, Weight: {item.weight})")
        else:
            print(f"Item {item.index + 1}: Skipped ")
            print(f"  (Weight {item.weight} > Remaining {current_capacity})")
            
    return total_value`;

  const dpPythonCode = `def knapsack_dp(capacity, weights, values, n):
    """
    Solves 0/1 Knapsack using Dynamic Programming.
    Returns: Max value and the list of selected item indices.
    """
    # 1. Create the DP table
    K = [[0 for x in range(capacity + 1)] for x in range(n + 1)]

    # 2. Build table K[][] in bottom-up manner
    for i in range(n + 1):
        for w in range(capacity + 1):
            if i == 0 or w == 0:
                K[i][w] = 0
            elif weights[i-1] <= w:
                # Max of: (Value + remaining) vs (without item)
                K[i][w] = max(values[i-1] + K[i-1][w-weights[i-1]], 
                              K[i-1][w])
            else:
                # Item too heavy, keep previous best
                K[i][w] = K[i-1][w]

    max_value = K[n][capacity]
    
    # 3. Find which items were selected (Backtracking)
    selected_items = []
    w = capacity
    for i in range(n, 0, -1):
        if K[i][w] != K[i-1][w]:
            selected_items.append(i)
            w -= int(weights[i-1])

    return max_value, selected_items, K`;

  const runGreedyAlgorithm = () => {
    setIsRunningGreedy(true);
    
    // Simulate execution
    setTimeout(() => {
      let output = '=== Greedy Knapsack Problem (0/1) ===\n\n';
      output += `Capacity: ${config.capacity} kg\n`;
      output += `Number of Items: ${config.items.length}\n\n`;
      
      // Create items with ratios
      const items = config.items.map((item, index) => ({
        value: item.value,
        weight: item.weight,
        index: index,
        ratio: item.weight > 0 ? item.value / item.weight : 0,
        id: item.id
      }));
      
      // Sort by ratio
      items.sort((a, b) => b.ratio - a.ratio);
      
      output += '--- Items Sorted by Value/Weight Ratio ---\n';
      items.forEach(item => {
        output += `Item ${item.id}: Ratio = ${item.ratio.toFixed(2)} `;
        output += `(Value: $${item.value}, Weight: ${item.weight}kg)\n`;
      });
      
      output += '\n--- Items Selected (0/1 Logic) ---\n';
      
      let totalValue = 0;
      let currentCapacity = config.capacity;
      
      items.forEach(item => {
        if (currentCapacity === 0) return;
        
        if (item.weight <= currentCapacity) {
          currentCapacity -= item.weight;
          totalValue += item.value;
          output += `Item ${item.id}: Taken 100% `;
          output += `(Value: $${item.value}, Weight: ${item.weight}kg)\n`;
        } else {
          output += `Item ${item.id}: Skipped `;
          output += `(Weight ${item.weight}kg > Remaining ${currentCapacity}kg)\n`;
        }
      });
      
      output += '\n' + '-'.repeat(50) + '\n';
      output += `Total Value in Knapsack: $${totalValue.toFixed(2)}\n`;
      
      setGreedyOutput(output);
      setIsRunningGreedy(false);
    }, 500);
  };

  const runDPAlgorithm = () => {
    setIsRunningDP(true);
    
    setTimeout(() => {
      let output = '=== 0/1 Knapsack Problem (Dynamic Programming) ===\n\n';
      output += `Capacity: ${config.capacity} kg\n`;
      output += `Number of Items: ${config.items.length}\n\n`;
      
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
      
      const maxValue = K[n][config.capacity];
      
      // Backtrack
      const selectedItems: number[] = [];
      let w = config.capacity;
      for (let i = n; i > 0; i--) {
        if (K[i][w] !== K[i-1][w]) {
          selectedItems.push(config.items[i-1].id);
          w -= weights[i-1];
        }
      }
      
      output += '--- Items Information ---\n';
      config.items.forEach((item, i) => {
        output += `Item ${item.id}: Value = $${item.value}, Weight = ${item.weight}kg\n`;
      });
      
      output += '\n--- DP Table (Last Row - Final Values) ---\n';
      output += 'Weight: ';
      for (let w = 0; w <= Math.min(config.capacity, 20); w += Math.max(1, Math.floor(config.capacity / 10))) {
        output += `${w}`.padStart(5) + ' ';
      }
      output += '\nValue:  ';
      for (let w = 0; w <= Math.min(config.capacity, 20); w += Math.max(1, Math.floor(config.capacity / 10))) {
        output += `${K[n][w]}`.padStart(5) + ' ';
      }
      output += '\n';
      
      output += '\n' + '-'.repeat(50) + '\n';
      output += `Maximum Value Possible: $${maxValue}\n`;
      output += `Items Selected (Indices): [${selectedItems.sort((a, b) => a - b).join(', ')}]\n\n`;
      
      output += '--- Selected Items Details ---\n';
      let totalWeight = 0;
      selectedItems.forEach(itemId => {
        const item = config.items.find(it => it.id === itemId);
        if (item) {
          output += `Item ${item.id}: Value = $${item.value}, Weight = ${item.weight}kg\n`;
          totalWeight += item.weight;
        }
      });
      output += `\nTotal Weight Used: ${totalWeight}kg / ${config.capacity}kg\n`;
      
      setDpOutput(output);
      setIsRunningDP(false);
    }, 500);
  };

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
          <div className="flex items-center justify-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Code2 className="w-12 h-12 text-purple-400" />
            </motion.div>
            <h1 className="text-white">Algorithm Code & Execution</h1>
          </div>
          <p className="text-purple-300">Python implementation with live execution</p>
        </motion.div>

        {/* Greedy Algorithm Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white flex items-center gap-2">
              <span className="w-3 h-3 bg-pink-500 rounded-full"></span>
              Greedy Algorithm - Python Code
            </h2>
            <motion.button
              onClick={runGreedyAlgorithm}
              disabled={isRunningGreedy}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
            >
              {isRunningGreedy ? (
                <>
                  <Terminal className="w-4 h-4 animate-pulse" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Run Code
                </>
              )}
            </motion.button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Python Code */}
            <div className="bg-black/40 rounded-xl p-4 border border-pink-500/20">
              <h3 className="text-pink-300 mb-3">Python Implementation:</h3>
              <pre className="text-white/90 text-xs font-mono overflow-x-auto max-h-96 overflow-y-auto">
                {greedyPythonCode}
              </pre>
            </div>

            {/* Output */}
            <div className="bg-black/40 rounded-xl p-4 border border-green-500/20">
              <h3 className="text-green-300 mb-3 flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                Output:
              </h3>
              <pre className="text-green-200 text-xs font-mono overflow-x-auto max-h-96 overflow-y-auto whitespace-pre-wrap">
                {greedyOutput || 'Click "Run Code" to execute with your setup values...'}
              </pre>
            </div>
          </div>
        </motion.div>

        {/* Dynamic Programming Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white flex items-center gap-2">
              <span className="w-3 h-3 bg-cyan-500 rounded-full"></span>
              Dynamic Programming - Python Code
            </h2>
            <motion.button
              onClick={runDPAlgorithm}
              disabled={isRunningDP}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
            >
              {isRunningDP ? (
                <>
                  <Terminal className="w-4 h-4 animate-pulse" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Run Code
                </>
              )}
            </motion.button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Python Code */}
            <div className="bg-black/40 rounded-xl p-4 border border-cyan-500/20">
              <h3 className="text-cyan-300 mb-3">Python Implementation:</h3>
              <pre className="text-white/90 text-xs font-mono overflow-x-auto max-h-96 overflow-y-auto">
                {dpPythonCode}
              </pre>
            </div>

            {/* Output */}
            <div className="bg-black/40 rounded-xl p-4 border border-green-500/20">
              <h3 className="text-green-300 mb-3 flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                Output:
              </h3>
              <pre className="text-green-200 text-xs font-mono overflow-x-auto max-h-96 overflow-y-auto whitespace-pre-wrap">
                {dpOutput || 'Click "Run Code" to execute with your setup values...'}
              </pre>
            </div>
          </div>
        </motion.div>

        {/* Pseudocode Comparison */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Greedy Pseudocode */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
          >
            <h3 className="text-white mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-pink-500 rounded-full"></span>
              Greedy Pseudocode
            </h3>
            <div className="bg-gradient-to-br from-pink-500/10 to-purple-500/10 rounded-xl p-6 border border-pink-500/20">
              <pre className="text-white/90 text-sm font-mono overflow-x-auto">
{`function GreedyKnapsack(items, capacity):
    // Calculate ratio for each item
    for each item in items:
        item.ratio = item.value / item.weight
    
    // Sort by ratio (descending)
    sort(items, by ratio, descending)
    
    totalValue = 0
    totalWeight = 0
    selectedItems = []
    
    // Select items greedily
    for each item in items:
        if totalWeight + item.weight <= capacity:
            selectedItems.add(item)
            totalWeight += item.weight
            totalValue += item.value
    
    return (selectedItems, totalValue)`}
              </pre>
            </div>
          </motion.div>

          {/* DP Pseudocode */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
          >
            <h3 className="text-white mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-cyan-500 rounded-full"></span>
              DP Pseudocode
            </h3>
            <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-xl p-6 border border-cyan-500/20">
              <pre className="text-white/90 text-sm font-mono overflow-x-auto">
{`function DPKnapsack(items, capacity):
    n = items.length
    // Create DP table
    V[0...n][0...capacity] = 0
    
    // Fill table
    for i = 1 to n:
        for w = 0 to capacity:
            if items[i].weight <= w:
                V[i][w] = max(
                    V[i-1][w],
                    V[i-1][w - items[i].weight] + items[i].value
                )
            else:
                V[i][w] = V[i-1][w]
    
    // Backtrack to find items
    selectedItems = []
    w = capacity
    for i = n down to 1:
        if V[i][w] != V[i-1][w]:
            selectedItems.add(items[i])
            w -= items[i].weight
    
    return (selectedItems, V[n][capacity])`}
              </pre>
            </div>
          </motion.div>
        </div>

        {/* Complexity Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-white/20"
        >
          <h3 className="text-white mb-4 text-center">Complexity Analysis</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="px-4 py-3 text-left text-purple-300">Aspect</th>
                  <th className="px-4 py-3 text-left text-pink-300">Greedy</th>
                  <th className="px-4 py-3 text-left text-cyan-300">Dynamic Programming</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-white/10">
                  <td className="px-4 py-3 text-white">Time Complexity</td>
                  <td className="px-4 py-3 text-pink-200">O(n log n)</td>
                  <td className="px-4 py-3 text-cyan-200">O(n × W)</td>
                </tr>
                <tr className="border-b border-white/10">
                  <td className="px-4 py-3 text-white">Space Complexity</td>
                  <td className="px-4 py-3 text-pink-200">O(1)</td>
                  <td className="px-4 py-3 text-cyan-200">O(n × W)</td>
                </tr>
                <tr className="border-b border-white/10">
                  <td className="px-4 py-3 text-white">Optimality</td>
                  <td className="px-4 py-3 text-pink-200">Approximation</td>
                  <td className="px-4 py-3 text-cyan-200">Guaranteed Optimal</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-white">Implementation</td>
                  <td className="px-4 py-3 text-pink-200">Simple & Fast</td>
                  <td className="px-4 py-3 text-cyan-200">Complex but Exact</td>
                </tr>
              </tbody>
            </table>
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
            Next: Comparison
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}