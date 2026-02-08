import React, { useState, useEffect } from 'react';
import { Calculator, Trash2, Plus, Save, History, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner';

const GAUGE_FACTORS = {
  '0.4': 2.25,
  '0.5': 3.5,
  '0.6': 5.1,
  '0.9': 11.2
};

const CopperCalculator = () => {
  const [marketRate, setMarketRate] = useState('');
  const [rows, setRows] = useState([
    { id: Date.now(), pairs: '', meters: '', gauge: '0.4' }
  ]);
  const [savedCalculations, setSavedCalculations] = useState([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [calculationName, setCalculationName] = useState('');

  // Load saved calculations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('copper_calc_history');
    if (saved) {
      try {
        setSavedCalculations(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load saved calculations', e);
      }
    }
  }, []);

  // Add a new row
  const addRow = () => {
    setRows([...rows, { id: Date.now(), pairs: '', meters: '', gauge: '0.4' }]);
  };

  // Remove a row
  const removeRow = (id) => {
    if (rows.length > 1) {
      setRows(rows.filter(row => row.id !== id));
    } else {
      toast.error('At least one row is required');
    }
  };

  // Update row data
  const updateRow = (id, field, value) => {
    setRows(rows.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    ));
  };

  // Calculate weight for a single row
  const calculateRowWeight = (row) => {
    const pairs = parseFloat(row.pairs) || 0;
    const meters = parseFloat(row.meters) || 0;
    const factor = GAUGE_FACTORS[row.gauge] || 0;
    return (pairs * meters * factor) / 1000;
  };

  // Calculate total copper weight
  const totalWeight = rows.reduce((sum, row) => sum + calculateRowWeight(row), 0);

  // Calculate total market price
  const totalPrice = totalWeight * (parseFloat(marketRate) || 0);

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(value);
  };

  // Save current calculation
  const saveCalculation = () => {
    if (!calculationName.trim()) {
      toast.error('Please enter a name for this calculation');
      return;
    }

    const calculation = {
      id: Date.now(),
      name: calculationName,
      date: new Date().toISOString(),
      marketRate,
      rows: [...rows],
      totalWeight,
      totalPrice
    };

    const updated = [...savedCalculations, calculation];
    setSavedCalculations(updated);
    localStorage.setItem('copper_calc_history', JSON.stringify(updated));
    
    setShowSaveDialog(false);
    setCalculationName('');
    toast.success('Calculation saved successfully');
  };

  // Load a saved calculation
  const loadCalculation = (calculation) => {
    setMarketRate(calculation.marketRate);
    setRows(calculation.rows.map(row => ({ ...row, id: Date.now() + Math.random() })));
    setShowHistoryDialog(false);
    toast.success(`Loaded: ${calculation.name}`);
  };

  // Delete a saved calculation
  const deleteCalculation = (id) => {
    const updated = savedCalculations.filter(calc => calc.id !== id);
    setSavedCalculations(updated);
    localStorage.setItem('copper_calc_history', JSON.stringify(updated));
    toast.success('Calculation deleted');
  };

  // Clear all rows
  const clearAll = () => {
    setRows([{ id: Date.now(), pairs: '', meters: '', gauge: '0.4' }]);
    setMarketRate('');
    toast.success('All fields cleared');
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-stone-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-6 h-6 text-orange-600" />
            <h1 className="text-xl font-bold text-stone-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              CopperCalc
            </h1>
          </div>
          <div className="flex gap-2">
            <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
              <DialogTrigger asChild>
                <Button 
                  data-testid="history-button"
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                >
                  <History className="w-4 h-4" />
                  <span className="hidden sm:inline">History</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto bg-white">
                <DialogHeader>
                  <DialogTitle>Saved Calculations</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  {savedCalculations.length === 0 ? (
                    <p className="text-center text-stone-500 py-8">No saved calculations yet</p>
                  ) : (
                    savedCalculations.map((calc) => (
                      <div 
                        key={calc.id} 
                        className="border border-stone-200 rounded-lg p-4 hover:border-orange-300 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-stone-900">{calc.name}</h3>
                            <p className="text-xs text-stone-500">
                              {new Date(calc.date).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <Button
                            data-testid={`delete-calc-${calc.id}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCalculation(calc.id)}
                            className="text-stone-400 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                          <div>
                            <span className="text-stone-500">Weight:</span>
                            <p className="font-mono font-medium">{calc.totalWeight.toFixed(2)} kg</p>
                          </div>
                          <div>
                            <span className="text-stone-500">Value:</span>
                            <p className="font-mono font-medium text-green-600">
                              {formatCurrency(calc.totalPrice)}
                            </p>
                          </div>
                        </div>
                        <Button
                          data-testid={`load-calc-${calc.id}`}
                          onClick={() => loadCalculation(calc)}
                          className="w-full"
                          size="sm"
                        >
                          Load Calculation
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-md mx-auto w-full px-4 py-6 pb-48">
        {/* Market Rate Input */}
        <div className="mb-6">
          <label 
            htmlFor="market-rate" 
            className="block text-center text-orange-800 font-bold mb-2 text-sm uppercase tracking-wider"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Today's Copper Market Rate
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-stone-400">
              ₹
            </span>
            <Input
              id="market-rate"
              data-testid="market-rate-input"
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={marketRate}
              onChange={(e) => setMarketRate(e.target.value)}
              className="bg-white border-2 border-orange-200 focus:border-orange-500 text-2xl font-bold text-center rounded-xl shadow-sm h-16 pl-12"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-stone-400">
              per KG
            </span>
          </div>
        </div>

        {/* Calculation Rows */}
        <div className="space-y-4 mb-4">
          {rows.map((row, index) => (
            <div 
              key={row.id}
              data-testid={`calculation-row-${index}`}
              className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 relative group"
            >
              {rows.length > 1 && (
                <button
                  data-testid={`remove-row-${index}`}
                  onClick={() => removeRow(row.id)}
                  className="absolute top-2 right-2 text-stone-300 hover:text-red-500 transition-colors p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                    Pairs
                  </label>
                  <Input
                    data-testid={`pair-count-${index}`}
                    type="number"
                    inputMode="decimal"
                    placeholder="0"
                    value={row.pairs}
                    onChange={(e) => updateRow(row.id, 'pairs', e.target.value)}
                    className="h-12 text-lg font-medium"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                    Meters
                  </label>
                  <Input
                    data-testid={`length-${index}`}
                    type="number"
                    inputMode="decimal"
                    placeholder="0"
                    value={row.meters}
                    onChange={(e) => updateRow(row.id, 'meters', e.target.value)}
                    className="h-12 text-lg font-medium"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                    Gauge
                  </label>
                  <Select
                    value={row.gauge}
                    onValueChange={(value) => updateRow(row.id, 'gauge', value)}
                  >
                    <SelectTrigger 
                      data-testid={`gauge-select-${index}`}
                      className="h-12 text-lg font-medium"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0.4">0.4mm</SelectItem>
                      <SelectItem value="0.5">0.5mm</SelectItem>
                      <SelectItem value="0.6">0.6mm</SelectItem>
                      <SelectItem value="0.9">0.9mm</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-3 border-t border-stone-100">
                <span className="text-xs uppercase tracking-wider text-stone-500 font-bold">
                  Row Weight
                </span>
                <span 
                  data-testid={`row-weight-${index}`}
                  className="text-lg font-mono font-medium text-stone-900"
                >
                  {calculateRowWeight(row).toFixed(3)} kg
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Add Row Button */}
        <button
          data-testid="add-row-button"
          onClick={addRow}
          className="w-full py-4 border-2 border-dashed border-stone-300 text-stone-500 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Row
        </button>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          <Button
            data-testid="clear-all-button"
            onClick={clearAll}
            variant="outline"
            className="h-12"
          >
            Clear All
          </Button>
          
          <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
            <DialogTrigger asChild>
              <Button
                data-testid="save-calculation-button"
                className="h-12 gap-2 text-white bg-stone-900 hover:bg-stone-800"
              >
                <Save className="w-4 h-4" />
                Save
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-white">
              <DialogHeader>
                <DialogTitle>Save Calculation</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Calculation Name
                  </label>
                  <Input
                    data-testid="calculation-name-input"
                    placeholder="e.g., Site A - Morning Batch"
                    value={calculationName}
                    onChange={(e) => setCalculationName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && saveCalculation()}
                  />
                </div>
                <Button
                  data-testid="confirm-save-button"
                  onClick={saveCalculation}
                  className="w-full"
                >
                  Save Calculation
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Bottom Summary (Sticky) */}
      <div 
        data-testid="total-summary"
        className="fixed bottom-0 left-0 right-0 bg-stone-900 text-white p-6 rounded-t-2xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-50 max-w-md mx-auto"
      >
        <div className="flex justify-between items-center mb-3">
          <span className="text-stone-400 text-sm uppercase tracking-widest">
            Total Copper Weight
          </span>
          <span 
            data-testid="total-weight"
            className="text-2xl font-mono font-bold text-white"
          >
            {totalWeight.toFixed(2)} kg
          </span>
        </div>
        
        <div className="flex justify-between items-center pt-3 border-t border-stone-700">
          <span className="text-stone-400 text-sm uppercase tracking-widest">
            Total Market Price
          </span>
          <span 
            data-testid="total-price"
            className="text-3xl font-mono font-bold text-green-400"
          >
            {formatCurrency(totalPrice)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CopperCalculator;