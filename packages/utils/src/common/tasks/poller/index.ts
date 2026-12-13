import { safeAwait, type SafeAwaitResult } from '../../async/thenable';

export interface PollerOptions<T> {
  /** 轮询任务 */
  task: () => Promise<T>;
  /** 轮询间隔（单位：ms） */
  interval: number;
}

/** 解绑函数 */
type Unsubscribe = () => void;

/** callback类型 */
export type PollerCallback<T> = (result: SafeAwaitResult<T>) => void;

export interface Poller<T> {
  /** 启动轮询（要立即先跑一轮，可在 start 前 refresh） */
  start(): void;
  /** 立即刷新：在飞则共享该轮；正常返回 Promise；不受reset/destroy影响 */
  refresh(): Promise<SafeAwaitResult<T>>;
  /** 停止轮询 */
  stop(): void;

  /** 重置轮询状态（stop + 作废已发出轮：其结果回来后不发布） */
  reset(): void;
  /** 销毁轮询器（reset + 解绑回调） */
  destroy(): void;

  /** 注册轮询结果回调 */
  onResult(cb: PollerCallback<T>): Unsubscribe;

  /** 是否正在轮询（定时器层面）*/
  isRunning(): boolean;
  /** 轮询任务是否正在运行（任务层面）*/
  isBusy(): boolean;
}

/**
 * @author sonion
 * @description 创建一个轮询器
 * @param {PollerOptions<T>} options 轮询器选项
 * @param {options.task} - 轮询任务, 返回一个 Promise
 * @param {options.interval} - 轮询间隔（单位：ms），默认值为 1000ms
 * @returns  {Poller<T>} - 轮询器实例
 */
export const createPoller = <T>(options: PollerOptions<T>): Poller<T> => {
  let isRunning = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let currentTask: Promise<SafeAwaitResult<T>> | undefined;
  let epoch = 0; // 代号：reset/destroy 时自增，作废在飞轮的广播

  const callbackSet = new Set<PollerCallback<T>>();
  const onResult = (cb: PollerCallback<T>): Unsubscribe => {
    callbackSet.add(cb);
    return () => callbackSet.delete(cb);
  };

  /** 跑一轮（单飞：在飞则共享同一轮） */
  const runRound = async (): Promise<SafeAwaitResult<T>> => {
    if (currentTask) return currentTask;
    const myEpoch = epoch;
    const result = await (currentTask = safeAwait(options.task()));
    if (myEpoch === epoch) {
      currentTask = void 0;
      callbackSet.forEach((cb) => {
        try {
          cb(result);
        } catch (err) {
          console.error('Poller callback error:', err);
        }
      });
    }
    return result;
  };

  const schedule = () => {
    const myTimer = (timer = setTimeout(async () => {
      await runRound();
      // 身份校验：句柄被换（stop→start 等场景）说明本链已过时，不再续命
      if (isRunning && timer === myTimer) schedule();
    }, options.interval || 1000));
  };

  const start = () => {
    if (isRunning) return;
    isRunning = true;
    schedule();
  };

  const stop = () => {
    clearTimeout(timer);
    isRunning = false;
  };

  const reset = () => {
    epoch++;
    stop();
    currentTask = void 0;
  };

  return {
    onResult,
    start,
    stop,
    refresh: runRound,
    reset,
    destroy: () => {
      reset();
      callbackSet.clear();
    },
    isRunning: () => isRunning,
    isBusy: () => !!currentTask,
  };
};
