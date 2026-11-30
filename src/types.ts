export type Role='HT'|'AT'|'TIC'|'PARA TEACHER'|'PART TIMER';
export type Stream='Arts'|'Science'|'Commerce';
export type Day='Monday'|'Tuesday'|'Wednesday'|'Thursday'|'Friday'|'Saturday'|'Sunday';
export interface Teacher {id:string;name:string;role:Role;stream:Stream;appointment:'Primary'|'Class V–VIII'|'Class IX–X'|'Class XI–XII'|'Normal Section';subjects:string[];mobile:string;classTeacherClass:string;classTeacherSection:string;partDays:Day[];htWantsClass:boolean;htDays:Day[];htClass:string;htSection:string;htSubject:string;}
export interface SchoolClass {name:string;sections:string[];subjectsBySection:Record<string,string[]>}
export interface Period {start:string;end:string;label:string}
export interface Profile {schoolName:string;designation:'HT'|'TIC';headName:string;days:Day[];start:string;end:string;periods:Period[];tiffinStart:string;tiffinEnd:string;specialEnabled:boolean;whatsappGroup:string;whatsappEnabled:boolean}
export interface Slot {id:string;day:Day;className:string;section:string;period:number;subject:string;teacherId:string;substituteFor?:string}
export interface AppData {profile:Profile;teachers:Teacher[];classes:SchoolClass[];routine:Slot[];absent:Record<string,string[]>}
export const DAYS:Day[]=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const SUBJECTS:Record<Stream,string[]>={Arts:['Bengali','English','History','Geography','Political Science','Economics','Sanskrit','Physical Education','Drawing'],Science:['Bengali','English','Mathematics','Physical Science','Life Science','Computer','Environmental Science'],Commerce:['Bengali','English','Mathematics','Accountancy','Business Studies','Economics','Computer']};
export const uid=()=>Math.random().toString(36).slice(2,10);
