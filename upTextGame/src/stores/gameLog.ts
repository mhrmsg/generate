import { defineStore } from 'pinia';

export type LogType = 'normal' | 'combat' | 'gain' | 'danger' | 'info';

export interface LogEntry {
  id: number;
  content: string;
  type: LogType;
  timestamp: number;
}

export const useGameLogStore = defineStore('gameLog', {
  state: () => ({
    logs: [] as LogEntry[],
    nextId: 1
  }),
  actions: {
    addLog(content: string, type: LogType = 'normal') {
      this.logs.push({
        id: this.nextId++,
        content,
        type,
        timestamp: Date.now()
      });
      
      // 保持日志数量在一定范围内，防止内存溢出
      if (this.logs.length > 200) {
        this.logs.shift();
      }
    },
    clearLogs() {
      this.logs = [];
    }
  }
});

