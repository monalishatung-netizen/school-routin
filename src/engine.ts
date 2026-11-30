import {AppData,Day,Slot,Teacher,SchoolClass,uid} from './types';
const groupOK=(t:Teacher,c:string)=>t.appointment==='Normal Section'||(t.appointment==='Primary'&&/^(I|II|III|IV|1|2|3|4|Primary)/i.test(c))||(t.appointment==='Class V–VIII'&&/^(V|VI|VII|VIII|5|6|7|8)/i.test(c))||(t.appointment==='Class IX–X'&&/^(IX|X|9|10)/i.test(c))||(t.appointment==='Class XI–XII'&&/^(XI|XII|11|12)/i.test(c));
export function validate(data:AppData, slots:Slot[]):string[]{
 const errors:string[]=[]; const teacherTime=new Set<string>(),classTime=new Set<string>(),subjectTeacher=new Map<string,string>();
 for(const s of slots){const t=data.teachers.find(x=>x.id===s.teacherId);if(!t){errors.push(`${s.day}, ${s.className}-${s.section}, Period ${s.period}: শিক্ষক নির্বাচন করা হয়নি।`);continue;}
 const tk=`${s.day}|${s.period}|${t.id}`, ck=`${s.day}|${s.period}|${s.className}|${s.section}`;
 if(teacherTime.has(tk))errors.push(`${t.name} একই সময়ে একাধিক ক্লাস পেয়েছেন (${s.day}, Period ${s.period})।`);
 if(classTime.has(ck))errors.push(`${s.className}-${s.section} একই Period-এ একাধিক বিষয় পেয়েছে (${s.day}, Period ${s.period})।`);
 teacherTime.add(tk);classTime.add(ck);
 const sk=`${s.day}|${s.className}|${s.section}|${s.subject}`, prev=subjectTeacher.get(sk);if(prev&&prev!==t.id)errors.push(`${s.day}-এ ${s.className}-${s.section}-এর ${s.subject} বিষয়ে একাধিক শিক্ষক দেওয়া হয়েছে।`);subjectTeacher.set(sk,t.id);
 if(!t.subjects.includes(s.subject))errors.push(`${t.name}-এর Appointment Subject-এ ${s.subject} নেই।`);
 if(!groupOK(t,s.className))errors.push(`${t.name}-এর Appointment Group (${t.appointment}) এবং ${s.className} মিলছে না।`);
 if(t.role==='PART TIMER'&&!t.partDays.includes(s.day))errors.push(`${t.name} ${s.day} স্কুলে আসেন না; এই দিনে ক্লাস দেওয়া হয়েছে।`);
 if((t.role==='HT'||t.role==='TIC')&&!t.htWantsClass)errors.push(`${t.name} ক্লাস নিতে চান না বলে সেট করা আছে।`);
 }
 return [...new Set(errors)];
}
export function generate(data:AppData):{slots:Slot[];warnings:string[]}{
 const slots:Slot[]=[];const warnings:string[]=[];const used=new Set<string>();const classUsed=new Set<string>();const daySubTeacher=new Map<string,string>();const counts=new Map<string,number>();
 const periodCount=data.profile.periods.length;
 for(const day of data.profile.days){for(const cls of data.classes){for(const sec of cls.sections){
 const subjects=cls.subjectsBySection[sec]||[];if(!subjects.length){warnings.push(`${cls.name}-${sec}: কোনো Subject যোগ করা নেই।`);continue;}
 const order=[...subjects]; // vary the order by weekday, avoiding a fixed identical daily sequence
 const shift=data.profile.days.indexOf(day)%Math.max(1,order.length);const rotated=[...order.slice(shift),...order.slice(0,shift)];
 for(let p=1;p<=periodCount;p++){const subject=rotated[(p-1)%rotated.length];if(data.profile.tiffinStart&&data.profile.tiffinEnd){const period=data.profile.periods[p-1];if(period&&period.start>=data.profile.tiffinStart&&period.start<data.profile.tiffinEnd)continue;}
 const key=`${day}|${p}|${cls.name}|${sec}`;if(classUsed.has(key))continue;
 const candidates=data.teachers.filter(t=>t.subjects.includes(subject)&&groupOK(t,cls.name)&&!(t.role==='PART TIMER'&&!t.partDays.includes(day))&&(!(t.role==='HT'||t.role==='TIC')||t.htWantsClass&&t.htDays.includes(day)&&(!t.htClass||t.htClass===cls.name)&&(!t.htSection||t.htSection===sec)&&(!t.htSubject||t.htSubject===subject))&&!used.has(`${day}|${p}|${t.id}`));
 candidates.sort((a,b)=>(counts.get(a.id)||0)-(counts.get(b.id)||0));
 let teacher=candidates[0];
 if(!teacher){const fallback=data.teachers.filter(t=>t.subjects.includes(subject)&&!(t.role==='PART TIMER'&&!t.partDays.includes(day))&&!used.has(`${day}|${p}|${t.id}`)).sort((a,b)=>(counts.get(a.id)||0)-(counts.get(b.id)||0))[0];teacher=fallback;if(teacher)warnings.push(`${day} Period ${p}: ${cls.name}-${sec} ${subject}-এ ${teacher.name} কে Appointment Group-এর বাইরে fallback হিসেবে দেওয়া হয়েছে।`);}
 if(!teacher){warnings.push(`${day} Period ${p}: ${cls.name}-${sec} ${subject}-এর জন্য উপযুক্ত শিক্ষক পাওয়া যায়নি।`);continue;}
 const sameDayKey=`${day}|${cls.name}|${sec}|${subject}`;const existing=daySubTeacher.get(sameDayKey);if(existing&&existing!==teacher.id){const fixed=data.teachers.find(t=>t.id===existing);if(fixed&&!used.has(`${day}|${p}|${fixed.id}`))teacher=fixed;}
 daySubTeacher.set(sameDayKey,teacher.id);used.add(`${day}|${p}|${teacher.id}`);classUsed.add(key);counts.set(teacher.id,(counts.get(teacher.id)||0)+1);
 slots.push({id:uid(),day,className:cls.name,section:sec,period:p,subject,teacherId:teacher.id});
 }}}
 }
 if(data.profile.specialEnabled){for(const cls of data.classes){const n=parseInt(cls.name.replace(/\D/g,''),10);if(!Number.isFinite(n)||n<5||n>10)continue;for(const special of ['Sports','Computer','Drawing']){const present=slots.some(s=>s.className===cls.name&&s.subject===special);if(!present){const sec=cls.sections[0];const teacher=data.teachers.find(t=>t.subjects.includes(special));if(sec&&teacher){const day=data.profile.days[0];let p=periodCount;while(p>0&&slots.some(s=>s.day===day&&s.period===p&&(s.className===cls.name&&s.section===sec||s.teacherId===teacher.id)))p--;if(p>0)slots.push({id:uid(),day,className:cls.name,section:sec,period:p,subject:special,teacherId:teacher.id});else warnings.push(`${cls.name}: ${special} সাপ্তাহিকভাবে বসানো যায়নি।`);}else warnings.push(`${cls.name}: ${special}-এর জন্য Subject/Teacher সেট করা নেই।`);}}}}
 return {slots,warnings};
}
export function freeTeachers(data:AppData,day:Day,period:number,subject:string,className:string){const busy=new Set(data.routine.filter(s=>s.day===day&&s.period===period).map(s=>s.teacherId));return data.teachers.filter(t=>!busy.has(t.id)&&!(t.role==='PART TIMER'&&!t.partDays.includes(day))&&t.subjects.includes(subject)&&groupOK(t,className)).sort((a,b)=>Number(b.appointment!=='Normal Section')-Number(a.appointment!=='Normal Section'));}
