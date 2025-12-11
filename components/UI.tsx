import React, { useState } from 'react';
import { TemplateType } from '../types';
import { Sparkles, Heart, Flower, Zap, Disc, Mic, Search } from 'lucide-react';
import { generateParticleTheme } from '../services/geminiService';

interface UIProps {
  currentTemplate: TemplateType;
  onSelectTemplate: (t: TemplateType) => void;
  onColorChange: (color: string) => void;
  onCustomConfig: (config: any) => void;
  currentColor: string;
  handDetected: boolean;
}

export const UI: React.FC<UIProps> = ({ 
  currentTemplate, 
  onSelectTemplate, 
  onColorChange, 
  onCustomConfig, 
  currentColor,
  handDetected 
}) => {
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiInput, setShowAiInput] = useState(false);

  const handleAiGenerate = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    try {
      const config = await generateParticleTheme(aiPrompt);
      onCustomConfig(config);
      onSelectTemplate(TemplateType.CUSTOM);
      setShowAiInput(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const templates = [
    { id: TemplateType.HEARTS, icon: Heart, label: 'Hearts' },
    { id: TemplateType.FLOWERS, icon: Flower, label: 'Flowers' },
    { id: TemplateType.SATURN, icon: Disc, label: 'Saturn' },
    { id: TemplateType.FIREWORKS, icon: Zap, label: 'Fireworks' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10">
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-2xl">
          <h1 className="text-white font-bold text-xl flex items-center gap-2">
            <Sparkles className="text-cyan-400" />
            Gesture Particles
          </h1>
          <p className="text-white/60 text-xs mt-1">
            {handDetected 
              ? <span className="text-green-400">● Hands Detected - Pinch to scale</span> 
              : <span className="text-red-400">● Show hands to camera</span>}
          </p>
        </div>
      </div>

      {/* AI Prompt Overlay */}
      {showAiInput && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center pointer-events-auto z-50">
           <div className="bg-zinc-900 p-6 rounded-2xl border border-white/10 w-full max-w-md shadow-2xl">
              <h2 className="text-white text-lg font-semibold mb-4">Describe a Mood</h2>
              <textarea 
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. A calm snowy night in a cyberpunk city..."
                className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-cyan-500 min-h-[100px]"
              />
              <div className="flex gap-2 mt-4 justify-end">
                <button 
                  onClick={() => setShowAiInput(false)}
                  className="px-4 py-2 text-white/60 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAiGenerate}
                  disabled={isGenerating}
                  className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-medium flex items-center gap-2 disabled:opacity-50"
                >
                  {isGenerating ? 'Dreaming...' : 'Generate Magic'}
                  {!isGenerating && <Sparkles size={16} />}
                </button>
              </div>
           </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col gap-4 items-end pointer-events-auto">
        {/* Template Switcher */}
        <div className="bg-black/40 backdrop-blur-md p-2 rounded-xl border border-white/10 flex flex-col gap-2">
           {templates.map(t => (
             <button
               key={t.id}
               onClick={() => onSelectTemplate(t.id)}
               className={`p-3 rounded-lg transition-all flex items-center gap-3 w-40 ${
                 currentTemplate === t.id 
                   ? 'bg-white/20 text-white shadow-lg' 
                   : 'hover:bg-white/10 text-white/70'
               }`}
             >
               <t.icon size={20} />
               <span className="text-sm font-medium">{t.label}</span>
             </button>
           ))}
           
           {/* Magic AI Button */}
           <button
             onClick={() => setShowAiInput(true)}
             className={`p-3 rounded-lg transition-all flex items-center gap-3 w-40 bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 hover:border-purple-400 text-purple-200`}
           >
             <Sparkles size={20} />
             <span className="text-sm font-medium">Magic AI</span>
           </button>
        </div>

        {/* Color Picker */}
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10">
          <label className="text-white/60 text-xs font-semibold mb-2 block">PARTICLE COLOR</label>
          <div className="flex gap-2">
            {['#ffffff', '#ff0055', '#00ccff', '#ffcc00', '#cc00ff', '#00ff88'].map(c => (
              <button
                key={c}
                onClick={() => onColorChange(c)}
                className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${currentColor === c ? 'border-white' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input 
              type="color" 
              value={currentColor} 
              onChange={(e) => onColorChange(e.target.value)}
              className="w-8 h-8 rounded-full overflow-hidden border-0 p-0 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
