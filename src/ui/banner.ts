import { theme } from './theme.js';

const ASCII_LOGO = `
   ___              __
  / _ | _________ / /  __ __
 / __ |/ __/ __/ _ \\ / // /
/_/ |_/_/  \\__/_//_/\\_, /
                   /___/
`;

export function printBanner() {
  console.log(theme.brand(ASCII_LOGO));
  console.log(theme.dim('  Architecture advisor for indie hackers\n'));
}
