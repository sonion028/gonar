const color = {
  warn: ['\x1b[48;2;255;224;102m', '\x1b[48;2;255;240;179m'],
  error: ['\x1b[48;2;240;128;128m', '\x1b[48;2;255;179;179m'],
  success: ['\x1b[48;2;144;238;144m', '\x1b[48;2;200;244;200m'],
} as const;

type ColorType = keyof typeof color;

/**
 * @author sonion
 * @description 打印彩色日志
 * @param {string} message 日志消息
 * @param {string} type 日志类型，默认 success。选项有 warn, error, success
 */
export const clog = (message: string, type: ColorType = 'success') => {
  const [BG_ARROW, BG_MSG] = color[type];

  const FG_WHITE = '\x1b[37m'; // 箭头白色文字（中色背景配白字）
  const FG_BLACK = '\x1b[30m'; // message 黑色文字（浅色背景配深字才清晰）
  const BOLD = '\x1b[1m'; // 加粗
  const NORMAL = '\x1b[22m'; // 取消加粗（保留前景/背景色）
  const RESET = '\x1b[0m'; // 重置，否则后面输出都会带颜色
  console.log(
    `${BG_ARROW}${BOLD}${FG_WHITE} >${NORMAL}${FG_WHITE}> ${RESET}${BG_MSG}${FG_BLACK} ${message} ${RESET}`
  );
};
