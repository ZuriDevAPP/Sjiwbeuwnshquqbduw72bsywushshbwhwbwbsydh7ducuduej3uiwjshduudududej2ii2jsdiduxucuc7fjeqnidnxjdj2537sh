export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const DUR = 31 * FPS;
export type Word = { text: string; start: number };
export type Line = { text: string; start: number; end: number; words: Word[] };
// LRCLIB 18784800 hasWordSync, clip = reference audio (song ~27.5s offset)
export const LINES: Line[] = [
  { text: "And you're spending all your time in this wrong situation", start: 1.01, end: 2.99, words: [["And ",1.01],["you're ",1.12],["spending ",1.25],["all ",1.6],["your ",1.78],["time ",1.97],["in ",2.23],["this ",2.34],["wrong ",2.51],["situation",2.68]].map(([text,start])=>({text:text as string,start:start as number})) },
  { text: "And anytime you want it to stop", start: 4.25, end: 5.79, words: [["And ",4.25],["anytime ",4.38],["you ",4.87],["want ",5.1],["it ",5.28],["to ",5.58],["stop",5.73]].map(([text,start])=>({text:text as string,start:start as number})) },
  { text: "I know I can treat you better than he can", start: 6.55, end: 10.69, words: [["I ",6.55],["know ",6.6],["I ",6.76],["can ",6.84],["treat ",7.07],["you ",7.38],["better ",7.58],["than ",10.24],["he ",10.45],["can",10.57]].map(([text,start])=>({text:text as string,start:start as number})) },
  { text: "And any girl like you deserves a gentleman", start: 11.93, end: 16.53, words: [["And ",11.93],["any ",12.06],["girl ",12.24],["like ",12.56],["you ",13.02],["deserves ",13.41],["a ",15.64],["gentleman",15.97]].map(([text,start])=>({text:text as string,start:start as number})) },
  { text: "Tell me, why are we wasting time on all your wasted crying", start: 17.78, end: 20.22, words: [["Tell ",17.78],["me, ",17.91],["why ",18.02],["are ",18.18],["we ",18.35],["wasting ",18.44],["time ",18.76],["on ",18.92],["all ",19.0],["your ",19.53],["wasted ",19.68],["crying",20.12]].map(([text,start])=>({text:text as string,start:start as number})) },
  { text: "When you should be with me instead?", start: 20.94, end: 22.9, words: [["When ",20.94],["you ",21.17],["should ",21.33],["be ",21.66],["with ",21.81],["me ",22.13],["instead?",22.23]].map(([text,start])=>({text:text as string,start:start as number})) },
  { text: "I know I can treat you better, better than he can", start: 24.09, end: 30.38, words: [["I ",24.09],["know ",24.16],["I ",24.38],["can ",24.46],["treat ",24.65],["you ",24.98],["better, ",25.17],["better ",27.34],["than ",27.95],["he ",28.72],["can",29.09]].map(([text,start])=>({text:text as string,start:start as number})) },
];
