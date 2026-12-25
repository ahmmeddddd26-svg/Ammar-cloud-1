import { createClient } from '@supabase/supabase-js';
import './style.css';

const $ = (id) => document.getElementById(id);
const config = window.AMMAR_CLOUD_CONFIG || {};
const ready = Boolean(config.supabaseUrl && config.supabaseAnonKey);
const supabase = ready ? createClient(config.supabaseUrl, config.supabaseAnonKey) : null;
let user = null, currentPath = '', signup = false, lang = 'ar';
const copy = {
  ar: { title:'مساحتك السحابية',hint:'سجّل الدخول للوصول إلى ملفاتك من أي مكان.',email:'البريد الإلكتروني',pass:'كلمة المرور',login:'دخول',signup:'إنشاء حساب جديد',create:'إنشاء الحساب',files:'ملفاتي',home:'الرئيسية',upload:'رفع الملفات',folder:'اسم المجلد الجديد',newFolder:'+ مجلد',logout:'خروج',empty:'هذا المجلد فارغ.',config:'أضف إعدادات Supabase في config.js أولاً.',configured:'تم الاتصال',working:'جارٍ التنفيذ…',uploaded:'تم الرفع',failed:'حدث خطأ: ',back:'رجوع',folderPrompt:'اسم المجلد',delete:'حذف',download:'تنزيل',file:'ملف',folderType:'مجلد',confirm:'هل تريد حذف هذا العنصر؟',badFolder:'اسم المجلد غير صالح.' },
  en: { title:'Your cloud space',hint:'Sign in to access your files anywhere.',email:'Email address',pass:'Password',login:'Sign in',signup:'Create a new account',create:'Create account',files:'My files',home:'Home',upload:'Upload files',folder:'New folder name',newFolder:'+ Folder',logout:'Sign out',empty:'This folder is empty.',config:'Add your Supabase settings in config.js first.',configured:'Connected',working:'Working…',uploaded:'Upload complete',failed:'Error: ',back:'Back',folderPrompt:'Folder name',delete:'Delete',download:'Download',file:'File',folderType:'Folder',confirm:'Delete this item?',badFolder:'Invalid folder name.' }
};
const t = (k) => copy[lang][k] || k;
function say(message, bad=false) { $('status').textContent = message; $('status').className = bad ? 'error' : 'notice'; }
function applyLanguage() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('authTitle').textContent=t('title'); $('authHint').textContent=t('hint'); $('emailLabel').textContent=t('email'); $('passwordLabel').textContent=t('pass'); $('authSubmit').textContent=signup?t('create'):t('login'); $('modeBtn').textContent=signup?t('login'):t('signup'); $('filesTitle').textContent=t('files'); $('pathLabel').textContent=currentPath||t('home'); $('uploadBtn').textContent=t('upload'); $('folderName').placeholder=t('folder'); $('folderBtn').textContent=t('newFolder'); $('logoutBtn').textContent=t('logout'); $('langBtn').textContent=lang==='ar'?'EN':'عربي';
}
function pathFor(name) { return [user.id,currentPath,name].filter(Boolean).join('/'); }
function parentPath() { currentPath=currentPath.split('/').slice(0,-1).join('/'); }
function showFiles() { $('authPanel').classList.add('hidden'); $('filesPanel').classList.remove('hidden'); $('logoutBtn').classList.remove('hidden'); applyLanguage(); loadFiles(); }
async function loadFiles() {
  if(!user) return;
  say(t('working'));
  const prefix=[user.id,currentPath].filter(Boolean).join('/');
  const {data,error}=await supabase.storage.from('ammar-files').list(prefix,{limit:500,sortBy:{column:'name',order:'asc'}});
  if(error){say(t('failed')+error.message,true);return;}
  const dirs=data.filter(x=>x.id===null || x.metadata===null).filter(x=>x.name!==' .keep');
  const files=data.filter(x=>x.id!==null && x.metadata!==null);
  const list=$('fileList'); list.replaceChildren();
  if(!data.length){list.textContent=t('empty');}
  for(const item of dirs) addItem(item,true);
  for(const item of files) addItem(item,false);
  say(t('configured'));
}
function addItem(item,isFolder) {
  const row=document.createElement('article'); row.className='file-item';
  const info=document.createElement('button'); info.className='item-main'; info.textContent=(isFolder?'📁 ':'📄 ')+item.name;
  info.onclick=()=>{if(isFolder){currentPath=[currentPath,item.name].filter(Boolean).join('/');applyLanguage();loadFiles();}else download(item.name);};
  const del=document.createElement('button'); del.className='delete'; del.textContent='×'; del.title=t('delete'); del.onclick=()=>removeItem(item.name,isFolder);
  row.append(info,del); $('fileList').append(row);
}
async function download(name){const {data,error}=await supabase.storage.from('ammar-files').createSignedUrl(pathFor(name),120);if(error){say(t('failed')+error.message,true);return;}window.open(data.signedUrl,'_blank','noopener');}
async function removeItem(name,isFolder){if(!confirm(t('confirm')))return;const target=pathFor(name);if(isFolder){const {data,error}=await supabase.storage.from('ammar-files').list(target,{limit:500});if(error){say(t('failed')+error.message,true);return;}const paths=data.map(x=>target+'/'+x.name);if(paths.length){const r=await supabase.storage.from('ammar-files').remove(paths);if(r.error){say(t('failed')+r.error.message,true);return;}}}else{const {error}=await supabase.storage.from('ammar-files').remove([target]);if(error){say(t('failed')+error.message,true);return;}}loadFiles();}
$('authForm').addEventListener('submit',async e=>{e.preventDefault();if(!ready){say(t('config'),true);return;}say(t('working'));const email=$('email').value.trim(),password=$('password').value;const result=signup?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});if(result.error){say(t('failed')+result.error.message,true);return;}user=result.data.user;if(signup&&!result.data.session){say(lang==='ar'?'تحقق من بريدك الإلكتروني لتأكيد الحساب.':'Check your email to confirm your account.');return;}showFiles();});
$('modeBtn').onclick=()=>{signup=!signup;applyLanguage();};
$('logoutBtn').onclick=async()=>{await supabase.auth.signOut();user=null;currentPath='';$('filesPanel').classList.add('hidden');$('authPanel').classList.remove('hidden');$('logoutBtn').classList.add('hidden');say('');};
$('langBtn').onclick=()=>{lang=lang==='ar'?'en':'ar';applyLanguage();};
$('refreshBtn').onclick=loadFiles;
$('upBtn').onclick=()=>{if(currentPath){parentPath();applyLanguage();loadFiles();}};
$('uploadBtn').onclick=async()=>{const files=[...$('fileInput').files];if(!files.length)return;for(const file of files){const target=pathFor(file.name);const {error}=await supabase.storage.from('ammar-files').upload(target,file,{upsert:false});if(error){say(t('failed')+error.message,true);return;}}$('fileInput').value='';say(t('uploaded'));loadFiles();};
$('folderBtn').onclick=async()=>{const name=$('folderName').value.trim();if(!name||name.includes('/')||name==='.'||name==='..'){say(t('badFolder'),true);return;}const {error}=await supabase.storage.from('ammar-files').upload(pathFor(name+'/.keep'),new Blob(['']),{upsert:false,contentType:'text/plain'});if(error){say(t('failed')+error.message,true);return;}$('folderName').value='';loadFiles();};
if(ready){supabase.auth.getSession().then(({data})=>{if(data.session){user=data.session.user;showFiles();}});}else say(t('config'),true);
applyLanguage();
