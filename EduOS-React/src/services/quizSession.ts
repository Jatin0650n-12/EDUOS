// Use a new namespace for each login. Never read the old shared quiz keys.
const scope = () => 'eduos.quiz.v2.' + (localStorage.getItem('auth_token') ?
  localStorage.getItem('auth_token_expiry') : 'guest') + '.';
export const quizSession = {
  getItem: (key:string) => sessionStorage.getItem(scope()+key),
  setItem: (key:string, value:string) => sessionStorage.setItem(scope()+key,value),
  reset() {
    for (const key of ['quizQuestions','quizRole','quizResult','eduosPlan'])
      sessionStorage.removeItem(scope()+key);
  }
};
