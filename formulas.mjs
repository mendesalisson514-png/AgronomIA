import {groups} from './public/calc.js'
import assert from 'node:assert/strict'
const cases=[
[[.5,.2],100000],[[80000,.5,80],5],[[100000,.5],.2],[[20,4],5],[[2,80000,80,250],50],[[8000,2],4000],[[200,100],2],[[4],40000],[[50,20],10],
[[10,5],2],[[9000,450,10],2],[[500,30],150],[[2000,10,50],10000],[[200,250,50],1],[[100,20],5],[[300,10],30],[[600,3],200],
[[10,2,80],250],[[250,50],5],[[2,60],120],[[120,5,3],200],[[120,100],20],[[200,150],25]]
const all=Object.values(groups).flat()
assert.equal(all.length,cases.length)
all.forEach(([title,,,,fn],i)=>{let [args,expected]=cases[i];assert(Math.abs(fn(...args)-expected)<1e-7,title)})
console.log('OK • 23 exemplos de cálculo')
