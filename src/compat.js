// Minimum WebView support. Puzzle values contain only JSON primitives.
if(!window.structuredClone)window.structuredClone=value=>JSON.parse(JSON.stringify(value))
if(!Object.fromEntries)Object.fromEntries=entries=>entries.reduce((o,[k,v])=>{o[k]=v;return o},{})
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...nodes){this.textContent='';this.append(...nodes)}
