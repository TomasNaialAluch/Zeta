import type { Config } from 'tailwindcss'
export default { content:['./app/**/*.tsx','./components/**/*.tsx','./content/**/*.ts'],
theme:{extend:{colors:{paper:'#F4F1EB',ink:'#0E0E0E',g1:'#8A8783',g2:'#D9D6D0',
soft:'#C9C4BA',coal:'#181512',coal2:'#1D1915',scy:'#2C3B1C',
rojo:'hsl(8 82% 62%)',oro:'hsl(43 90% 63%)',verde:'hsl(86 58% 60%)',canela:'hsl(28 55% 58%)'},
fontFamily:{serif:['var(--serif)','serif'],sans:['var(--sans)','sans-serif']}}},plugins:[] } satisfies Config
