// Central theme. Colours read CSS variables so the admin theme editor can change them at runtime.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { ivory:'var(--c-ivory)', beige:'var(--c-beige)', sage:'var(--c-sage)', forest:'var(--c-forest)', butter:'var(--c-butter)', mist:'var(--c-mist)', cream:'var(--c-cream)' },
    fontFamily: { serif:['var(--f-head)','serif'], sans:['var(--f-body)','sans-serif'] },
    keyframes: { up:{from:{opacity:0,transform:'translateY(16px)'},to:{opacity:1,transform:'none'}} },
    animation: { up:'up .7s ease both' }
  } }
}
