import {startQuiz,answer,quizView} from '../plaka.js'
import assert from 'node:assert/strict'
for(let t=0;t<500;t++){
 const b={phase:'play'}
 startQuiz(b)
 const seen=new Set()
 for(let k=0;k<10;k++){
  const a=quizView(b,0),g=quizView(b,1)
  assert.deepEqual(a.question,g.question)
  assert(!('answer' in a.question))
  assert.equal(new Set(a.question.choices).size,4)
  const right=b.questions[k].answer
  seen.add(k%2?a.question.choices[right]:a.question.prompt)
  assert(!answer(b,0,4,k))
  assert(answer(b,0,right,k))
  assert(!answer(b,0,right,k))
  assert(answer(b,1,t%2?right:(right+1)%4,k))
 }
 assert.equal(seen.size,10)
 assert.equal(b.phase,'done')
 assert.equal(quizView(b,0).score,10)
 assert.equal(quizView(b,0).opponent,t%2?10:0)
 assert.equal(quizView(b,1).review.length,10)
}
console.log('500 PASS')
