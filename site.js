document.querySelectorAll('[data-service]').forEach(link=>link.addEventListener('click',()=>{document.querySelector('#service').value=link.dataset.service;}));
const form=document.querySelector('#quoteForm'),status=document.querySelector('#formStatus'),result=document.querySelector('#result'),output=document.querySelector('#requestText');
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const values=new FormData(form);
  const text='Здравствуйте! Хочу обсудить заказ в FabForge.\n\nИмя: '+String(values.get('customer')).trim()+'\nКонтакт: '+String(values.get('contact')).trim()+'\nУслуга: '+values.get('service')+'\nЗадача: '+String(values.get('details')).trim();
  output.value=text;result.hidden=false;status.hidden=false;
  try{if(!navigator.clipboard)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(text);status.textContent='Заявка скопирована. Отправьте её в мессенджер мастерской. Форма сама ничего не отправляет.';}
  catch{status.textContent='Заявка готова. Выделите текст ниже и скопируйте вручную для отправки в мессенджер.';}
});
document.querySelector('#selectText').addEventListener('click',()=>{output.focus();output.select();});
const calculatorScript=document.createElement('script');
calculatorScript.type='module';calculatorScript.src='calculator.mjs';document.body.appendChild(calculatorScript);

const modal=document.querySelector('#quote');
document.querySelectorAll('a[href="#quote"]').forEach(a=>a.onclick=e=>{e.preventDefault();modal.showModal()});
modal.querySelector('.close').onclick=()=>modal.close();
if(location.hash==='#quote')modal.showModal();
modal.onclose=()=>{if(location.hash==='#quote')history.replaceState(null,'',location.pathname+location.search)};
