import pc from 'picocolors';

export const theme = {
  brand: (text: string) => pc.cyan(text),
  accent: (text: string) => pc.magenta(text),
  success: (text: string) => pc.green(text),
  warning: (text: string) => pc.yellow(text),
  error: (text: string) => pc.red(text),
  dim: (text: string) => pc.dim(text),
  bold: (text: string) => pc.bold(text),
  heading: (text: string) => pc.bold(pc.cyan(text)),
};
