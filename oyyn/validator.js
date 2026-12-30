const pattern=/<\/?[a-zA-Z][^<>\r\n]*>|<#[a-fA-F0-9]{6,8}>|\{[^{}\r\n]+\}|%(?:\d+\$)?[-+0 #]*\d*(?:\.\d+)?[diufFeEgGsc]|\\+[nrt]|\r?\n/g;
function parseLine(s){
 const parts=s.match(pattern)||[], tags=[], vars=[], seq=[], scopes=[];
 let tagIndex=0;
 for (const token of parts) {
   if (/^(?:<|\\|\r?\n)/.test(token)) {
     tags.push(token);
     if(token[0]==='<')tagIndex++;
   } else {
     scopes.push(tagIndex+' '+token);
     if (token[0]==='%' && !/^%\d+\$/.test(token)) seq.push(token);
     else vars.push(token);
   }
 }
 const n=[...s.replace(pattern,t=>t[0]==='<'?'':'*')].length;
 return {tags,vars:vars.sort(),seq,n,scopes:scopes.sort()};
}
function replyKind(answer,source){
 const text=answer.trim();
 const canBeWarning=text.startsWith('? ')||/\{[^{}]*[: ,]\s*(?:plural|select|choose)\b/i.test(source);
 if(canBeWarning && /ручн[а-я]* провер|провери[а-я]* вручную|қолмен тексер|manual review|manually/i.test(text))return 'manual';
 return text.startsWith('? ')?'clarify':'line';
}
function check(src,dst,limit){
 const errors=[];
 if(!src.trim()||!dst.trim()) return ['Заполните обе строки для проверки.'];
 const kind=replyKind(dst,src);
 if(kind==='clarify')return ['Агент задал вопрос. Добавьте контекст и повторите запрос.'];
 if(kind==='manual')return ['Агент рекомендует ручную проверку. Проверьте строку в проекте.'];
 if(/^`/.test(dst.trim()) && !/^`/.test(src.trim()))errors.push('Уберите разметку Markdown вокруг ответа.');
 const a=parseLine(src), b=parseLine(dst);
 const print=arr=>arr.map(t=>t==='\n'?'⏎':t==='\r\n'?'⏎ (CRLF)':t).join('  ')||'∅';
 for(const [key,name] of [['vars','Переменные'],['seq','Порядок аргументов'],['tags','Теги и переносы']]){
  if(JSON.stringify(a[key])!==JSON.stringify(b[key])) errors.push(name+' — ожидалось '+print(a[key])+', получено '+print(b[key]));
 }
 if(!errors.length && JSON.stringify(a.scopes)!==JSON.stringify(b.scopes))errors.push('Проверьте, к каким переменным применяются теги. Положение относительно разметки изменилось.');
 if([src,dst].some(s=>/[{}]/.test(s.replace(pattern,'')) || /\{[^{}]*:(?:plural|select|choose)\b/i.test(s)))errors.push('Сложные или непарные скобки. Нужна ручная проверка.');
 if(limit>0 && b.n>limit)errors.push('Длиннее лимита на '+(b.n-limit)+' зн.');
 return errors;
}
