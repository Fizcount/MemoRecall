// aiQueue.js — SIMPLE ROBUST API QUEUE

class AIQueue {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
    this.minDelay = 1200; // 1.2 detik antar request (aman)
  }

  async enqueue(task) {
    return new Promise((resolve, reject) => {
      this.queue.push({ task, resolve, reject });
      this.processQueue();
    });
  }

  async processQueue() {
    if (this.isProcessing) return;
    if (this.queue.length === 0) return;

    this.isProcessing = true;

    const { task, resolve, reject } = this.queue.shift();

    try {
      const result = await task();
      resolve(result);
    } catch (err) {
      reject(err);
    }

    // delay agar tidak kena rate limit
    setTimeout(() => {
      this.isProcessing = false;
      this.processQueue();
    }, this.minDelay);
  }
}

export const aiQueue = new AIQueue();
