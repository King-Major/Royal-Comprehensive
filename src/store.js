import {useState,useEffect} from 'react'
export const CLASSES=['JSS 1','JSS 2','JSS 3','SS 1','SS 2','SS 3']
export const SESSIONS=['2025/2026','2026/2027']
export const SUBJECTS=['English Language','Mathematics','Basic Science','Civic Education','Computer Studies','Biology']
export const grade=t=>t>=70?['A','Excellent']:t>=60?['B','Very Good']:t>=50?['C','Credit']:t>=45?['D','Pass']:t>=40?['E','Weak Pass']:['F','Fail']
export function useLS(key,init){
  const [v,s]=useState(()=>{try{const r=localStorage.getItem(key);if(r)return JSON.parse(r)}catch{}return init()})
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}},[key,v])
  return [v,s]
}
export const nextId=list=>`RCSS/2026/${String(list.reduce((m,s)=>Math.max(m,+s.id.split('/')[2]||0),0)+1).padStart(3,'0')}`
const F=['Adaeze','Tunde','Ngozi','Seun','Folake','Chidi','Amina','Kunle','Bisi','Emeka','Zainab','Tobi','Yetunde','Ifeanyi','Hauwa','Dayo','Chiamaka','Segun','Ruth','Femi']
const L=['Adeyemi','Okafor','Balogun','Ibrahim','Ogunleye','Eze','Bello','Afolabi','Nwosu','Olawale']
export const seedStudents=()=>F.map((f,i)=>({id:`RCSS/2026/${String(i+1).padStart(3,'0')}`,first:f,last:L[(i*3)%10],gender:i%2?'Male':'Female',dob:`${2009+(i%6)}-0${1+(i%9)}-1${i%9}`,cls:CLASSES[i%6],session:'2026/2027',guardian:`Mr/Mrs ${L[(i*7)%10]}`,phone:`0803${String(1000000+i*37311).slice(0,7)}`,address:'Ibadan, Oyo State',created:Date.now()-i*86400000}))
export const seedResults=()=>{const r={};let n=7;seedStudents().forEach(s=>{r[s.id]={};SUBJECTS.forEach(sub=>{n=(n*31+17)%97;r[s.id][sub]={ca:12+n%27,exam:20+(n*3)%40}})});return r}
export const seedCourses=()=>SUBJECTS.map((n,i)=>({id:'c'+i,name:n,code:n.slice(0,3).toUpperCase(),classes:[...CLASSES],teacher:'Staff'}))
