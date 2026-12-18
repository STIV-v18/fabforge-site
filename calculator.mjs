export function estimate({amount,quantity,rate,setup,waste,kind}) {
  if(![amount,quantity,rate,setup,waste].every(Number.isFinite)||amount<=0||quantity<1||!Number.isInteger(quantity)||rate<=0||setup<0||waste<0||waste>100||quantity>10000||amount>1000000||rate>1000000||setup>1000000) return null;
  const production=amount*quantity*rate*(kind==='printer'?1+waste/100:1);
  const total=production+setup;
  return {production,setup,total,perItem:total/quantity};
}
if(typeof document!=='undefined') {
const section=document.createElement('section');
section.className='calculator';section.id='calculator';
section.innerHTML=`<h2>Расчёт стоимости</h2><div class="chosen"></div><div class="calc-layout"><form id="calcForm" class="form"><div class="field" hidden><label for="calcKind">Технология</label><select id="calcKind"><option value="printer">3D-печать</option><option value="cnc">ЧПУ-фрезеровка</option><option value="laser">Лазерная резка</option></select></div>
<div class="field" id="materialField"><label for="material">Пластик для FDM-печати</label><select id="material"><option>PLA</option><option>PETG</option><option>ABS</option><option>ASA</option><option>TPU</option></select></div>
<div class="form-row"><div class="field"><label id="amountLabel" for="calcAmount">Вес одной детали, г</label><input id="calcAmount" type="number" min="0.1" max="1000000" step="any" value="50" required aria-describedby="calcHint"></div><div class="field"><label for="calcQty">Количество, шт.</label><input id="calcQty" type="number" min="1" max="10000" step="1" value="1" required></div></div><p id="calcHint" class="form-note">Вес можно узнать в слайсере. Укажите расход материала с учётом поддержек.</p>
<details class="calc-settings"><summary>Тарифы и параметры</summary><div class="form-row"><div class="field"><label id="rateLabel" for="calcRate">Тариф, BYN / г</label><input id="calcRate" type="number" min="0.001" max="1000000" step="any" value="0.45" readonly></div><div class="field"><label for="calcSetup">Подготовка заказа, BYN</label><input id="calcSetup" type="number" min="0" max="1000000" step="any" value="10" readonly></div></div><div class="field" id="wasteField"><label for="calcWaste">Запас на расход материала, %</label><input id="calcWaste" type="number" min="0" max="100" step="any" value="0" required></div><p class="form-note">Подготовка учитывается один раз на заказ. Заготовка для фрезеровки и лазерной резки оплачивается отдельно.</p></details></form>
<aside class="calc-result"><span class="eyebrow">Предварительный расчёт</span><output id="calcTotal" class="calc-total" aria-live="polite"></output><p id="calcEach" class="calc-each"></p><button id="calcAdd" type="button" class="button">Добавить в заявку ↗</button><dl class="calc-breakdown"><div><dt>Изготовление</dt><dd id="calcProduction"></dd></div><div><dt>Подготовка заказа</dt><dd id="calcPreparation"></dd></div></dl><p id="calcAssumptions" class="calc-assumptions"></p><p id="calcError" role="status" hidden></p><p class="form-note">Это ориентир по введённым данным. Модель, сложность обработки, постобработка и доставка могут изменить стоимость.</p></aside></div>`;
document.querySelector('.desk').append(section);

requestAnimationFrame(()=>{if(['#process','#calculator'].includes(location.hash))document.querySelector(location.hash).scrollIntoView({behavior:'instant'});});

const byId=id=>document.getElementById(id);
const configs={printer:{service:'3D-печать',unit:'г',amount:50,rate:.45,setup:10,label:'Вес одной детали, г',hint:'Вес можно узнать в слайсере. Укажите расход материала с учётом поддержек.'},cnc:{service:'ЧПУ-фрезеровка',unit:'мин',amount:30,rate:.8,setup:10,label:'Время на одну деталь, мин',hint:'Введите предполагаемое время фрезеровки. Материал оплачивается отдельно; время уточняется по файлу.'},laser:{service:'Лазерная резка',unit:'мин',amount:10,rate:.5,setup:5,label:'Время на одну деталь, мин',hint:'Введите предполагаемое время резки или гравировки. Материал оплачивается отдельно; время уточняется по макету.'}};
const rates = { PLA: 0.45, PETG: 0.45, ABS: 0.55, ASA: 0.55, TPU: 0.75 };
const money=value=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'BYN',maximumFractionDigits:2}).format(value);
let values,last=null,lastNote='';
function update(){
 const kind=byId('calcKind').value,config=configs[kind];
 const printing = kind === 'printer';
 byId('materialField').hidden = !printing;
 byId('calcRate').value = printing ? rates[byId('material').value] : config.rate;
 byId('calcSetup').value = config.setup;
 values={kind,amount:byId('calcAmount').valueAsNumber,quantity:byId('calcQty').valueAsNumber,rate:byId('calcRate').valueAsNumber,setup:byId('calcSetup').valueAsNumber,waste:printing ? byId('calcWaste').valueAsNumber : 0};
 last=estimate(values);
 byId('calcAdd').disabled=!last;byId('calcError').hidden=!!last;
 if(!last){byId('calcError').textContent='Проверьте значения: вес / время и тариф должны быть больше нуля, количество — целым числом от 1 до 10 000.';byId('calcTotal').textContent='—';byId('calcEach').textContent='';byId('calcProduction').textContent='—';byId('calcPreparation').textContent='—';byId('calcAssumptions').textContent='';return;}
 byId('calcTotal').textContent=money(last.total);byId('calcEach').textContent=money(last.perItem)+' за штуку с учётом подготовки';
 byId('calcProduction').textContent=money(last.production);byId('calcPreparation').textContent=money(last.setup);
 lastNote=config.service+(printing?' ('+byId('material').value+')':'')+': '+values.amount+' '+config.unit+' × '+values.quantity+' шт. × '+money(values.rate)+' / '+config.unit+(kind==='printer'&&values.waste?' + запас '+values.waste+'%':'')+'. Подготовка: '+money(values.setup)+'.';
 byId('calcAssumptions').textContent=lastNote;
}
byId('calcKind').addEventListener('change',()=>{const kind=byId('calcKind').value,c=configs[kind];byId('amountLabel').textContent=c.label;byId('calcHint').textContent=c.hint;byId('rateLabel').textContent='Тариф, BYN / '+c.unit;byId('calcAmount').value=c.amount;byId('wasteField').hidden=kind!=='printer';update();});
byId('calcForm').addEventListener('input',update);byId('calcForm').addEventListener('submit',e=>e.preventDefault());
byId('calcAdd').addEventListener('click',()=>{if(!last)return;byId('service').value=configs[values.kind].service;const details=byId('details');const text='Предварительный расчёт FabForge: '+money(last.total)+'. '+lastNote+' Итоговую стоимость нужно подтвердить.';details.value=(details.value.trim()?details.value.trim()+'\n\n':'')+text;byId('quote').showModal();details.focus({preventScroll:true});});

function pick(kind){
 if(byId('calcKind').value!==kind){
  byId('calcKind').value=kind;
  byId('calcKind').dispatchEvent(new Event('change'));
 }
 byId('service').value=configs[kind].service;
 document.querySelectorAll('[data-pick]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.pick===kind)));
 document.querySelectorAll('.machine').forEach(panel=>panel.hidden=panel.querySelector('canvas').dataset.kind!==kind);
 
 
 section.querySelector('.chosen').textContent=configs[kind].service;
}
update();
pick(document.body.dataset.kind||'printer');
function restoreTab(){
 const panel=document.getElementById(location.hash.slice(1));
 if(panel?.matches('.machine'))pick(panel.querySelector('canvas').dataset.kind);
}
restoreTab();window.addEventListener('hashchange',restoreTab);
document.querySelectorAll('[data-pick]').forEach(a=>a.onclick=()=>pick(a.dataset.pick));
}
