export type SafeAwaitResult<T> = [true, null, T] | [false, Error, null];

/**
 * @author sonion
 * @description 安全的 await 函数。
 * @param {Promise<T>} promise 要执行的 Promise 函数
 * @returns {Promise<SafeAwaitResult<T>>} - 返回一个元组，第一个元素为是否成功，第二个元素为错误信息，第三个元素为数据
 */
export const safeAwait = async <T>(
  promise: Promise<T>
): Promise<SafeAwaitResult<T>> => {
  try {
    const data = await Promise.resolve(promise);
    return [true, null, data] as const;
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    return [false, error, null] as const;
  }
};

/**
 * @author sonion
 * @description Promise.try 的polyfill实现
 * @param p - promise 或 一个返回 promise 的函数
 */
export const promiseTry = <T>(p: PromiseLike<T> | (() => PromiseLike<T>)) => {
  return new Promise<T>((resolve) => {
    resolve(typeof p === 'function' ? p() : p);
  });
};

/**
 * @author sonion
 * @description 创建一个可解析的 Promise Promise.withResolvers的polyfill实现
 * @returns {{promise, resolve, reject}} - 包含 Promise、resolve、reject 函数的对象
 */
export const withResolver = <T>() => {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  return { promise, resolve, reject };
};
