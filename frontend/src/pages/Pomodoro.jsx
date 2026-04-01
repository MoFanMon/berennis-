import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { Coffee, Play, Pause, RotateCcw, Settings } from 'lucide-react';

const Pomodoro = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isBreak, setIsBreak] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    work: 25,
    shortBreak: 5,
    longBreak: 15,
  });

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak 
    ? ((breakDuration * 60 - timeLeft) / (breakDuration * 60)) * 100
    : ((workDuration * 60 - timeLeft) / (workDuration * 60)) * 100;

  useEffect(() => {
    let interval = null;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
      if (!isBreak) {
        setSessions(prev => prev + 1);
        setIsBreak(true);
        setTimeLeft(settings.shortBreak * 60);
      } else {
        setIsBreak(false);
        setTimeLeft(settings.work * 60);
      }
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, isBreak, settings]);

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  
  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(isBreak ? breakDuration * 60 : workDuration * 60);
  };

  const handleSkip = () => {
    setIsRunning(false);
    setIsBreak(!isBreak);
    setTimeLeft(isBreak ? workDuration * 60 : breakDuration * 60);
  };

  const handleSaveSettings = () => {
    setWorkDuration(settings.work);
    setBreakDuration(settings.shortBreak);
    setTimeLeft(isBreak ? settings.shortBreak * 60 : settings.work * 60);
    setShowSettings(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 p-8 flex items-center justify-center">
        <div className="max-w-lg w-full">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold gradient-text mb-2">番茄钟</h1>
            <p className="text-gray-500">
              {isBreak ? '休息一下' : '专注工作时间'}
            </p>
          </div>

          <Card className="p-8 text-center">
            <div className="relative w-64 h-64 mx-auto mb-8">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="#e5e7eb"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke={isBreak ? '#f97316' : '#10b981'}
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 120}
                  strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-bold text-gray-900 font-mono">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-gray-500 mt-2">
                  第 {sessions + 1} 个番茄
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 mb-6">
              {!isRunning ? (
                <Button size="lg" onClick={handleStart} className="w-32">
                  <Play className="w-5 h-5" />
                  开始
                </Button>
              ) : (
                <Button size="lg" variant="secondary" onClick={handlePause} className="w-32">
                  <Pause className="w-5 h-5" />
                  暂停
                </Button>
              )}
              
              <Button variant="ghost" onClick={handleReset}>
                <RotateCcw className="w-5 h-5" />
              </Button>
              
              <Button variant="ghost" onClick={() => setShowSettings(true)}>
                <Settings className="w-5 h-5" />
              </Button>
            </div>

            <Button variant="outline" onClick={handleSkip} className="w-full">
              {isBreak ? '跳过休息' : '跳过此番茄'}
            </Button>

            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>今日完成</span>
                <span className="font-medium text-gray-900">{sessions} 个番茄</span>
              </div>
              <div className="flex gap-2 mt-4 justify-center">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full ${
                      i < sessions % 8 ? 'bg-primary-500' : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </Card>

          <div className="mt-6 text-center text-gray-500 text-sm">
            <p>工作 {settings.work} 分钟，休息 {settings.shortBreak} 分钟</p>
            <p className="mt-1">每 4 个番茄后休息 {settings.longBreak} 分钟</p>
          </div>
        </div>
      </main>

      <Modal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        title="番茄钟设置"
      >
        <div className="space-y-4">
          <Input
            label="工作时长 (分钟)"
            type="number"
            min="1"
            max="60"
            value={settings.work}
            onChange={(e) => setSettings({ ...settings, work: parseInt(e.target.value) || 25 })}
          />
          <Input
            label="短休息 (分钟)"
            type="number"
            min="1"
            max="30"
            value={settings.shortBreak}
            onChange={(e) => setSettings({ ...settings, shortBreak: parseInt(e.target.value) || 5 })}
          />
          <Input
            label="长休息 (分钟)"
            type="number"
            min="1"
            max="60"
            value={settings.longBreak}
            onChange={(e) => setSettings({ ...settings, longBreak: parseInt(e.target.value) || 15 })}
          />
          <div className="flex gap-3 mt-6">
            <Button variant="secondary" onClick={() => setShowSettings(false)} className="flex-1">
              取消
            </Button>
            <Button onClick={handleSaveSettings} className="flex-1">
              保存
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Pomodoro;
