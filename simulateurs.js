'use strict';
const $=id=>document.getElementById(id),kind=document.body.dataset.kind;let unlocked=false,lastSent='',sending=false;let ttc=true;try{ttc=localStorage.getItem("lcda-tax")!=="ht"}catch{};
const money=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(ttc?n:n/1.2);
function populate(id,max,preferred,min=1){const node=$(id),old=preferred??(node.value!==''?Number(node.value):min);node.replaceChildren(...Array.from({length:max-min+1},(_,i)=>{const o=document.createElement('option');o.value=i+min;o.textContent=i+min;return o}));node.value=Math.min(max,Math.max(min,old));}
function render(){for(const id of ['ttc','ht']){const active=(id==='ttc')===ttc;$(id).setAttribute('aria-pressed',String(active));$(id).className=active?'active':'secondary';}const d=Number($('duration').value);let monthly,installation=0,count,lines=[];if(kind==='sols'){count=Number($('zones').value)*(Number($('relay').value)?2:1);populate('hotQty',count,undefined,0);populate('kitQty',count,undefined,0);if($('hot').value==='0')$('hotQty').value='0';if($('kit').value==='0')$('kitQty').value='0';$('hotQty').disabled=$('hot').value==='0';$('kitQty').disabled=$('kit').value==='0';const h=$('hot').value==='1'?Number($('hotQty').value):0,k=$('kit').value==='1'?Number($('kitQty').value):0,p=PRICES.floor[d];if($('coldCount'))$('coldCount').textContent=(count-h)+' robot(s) classique(s) et '+h+' à eau chaude';monthly=Math.ceil(((count-h)*p.cold+h*p.hot+k*p.kit-1e-8)*100)/100;lines=[Number($('zones').value)+' zone(s), '+count+' robot(s), formule '+(Number($('relay').value)?'Sérénité':'Essentiel'),h+' robot(s) à eau chaude, '+k+' raccordement(s)'];$('options').textContent=k?'Raccordement inclus dans le loyer : '+money(p.kit*k)+' / mois.':'Sans raccordement automatique.';}else{count=Number($('robots').value);const surface=Number($('surface').value),tier=surface<=1000?1000:surface<=3000?3000:surface<=5000?5000:null;if(!(surface>0)||!tier){$('price').textContent=surface>5000?'Sur étude':'Renseignez la surface';$('equipment').textContent=surface>5000?'Terrain supérieur à 5 000 m² : chiffrage personnalisé.':'Indiquez une surface supérieure à 0 m².';$('options').textContent='Pour un stade municipal : offre dédiée à '+money(499)+' '+(ttc?'TTC':'HT')+' / mois.';$('total').textContent='';$('send').href='mailto:sachalecoupdavance@gmail.com?subject='+encodeURIComponent('Étude tonte — '+(surface||'à préciser')+' m²')+'&body='+encodeURIComponent(['Bonjour, je souhaite une étude pour mon terrain.','Prénom : '+$('leadFirstName').value,'Nom : '+$('leadName').value,'Téléphone : '+($('leadPhone').value||'Non renseigné'),'Établissement : '+($('leadCompany').value||'Non renseigné'),'E-mail : '+$('leadEmail').value,'Commune : '+$('leadCity').value,'Surface : '+(surface||'à préciser')+' m²','Robots envisagés : '+count,'Durée envisagée : '+d+' mois'].join('\n'));return;}const p=PRICES.mowing[d][tier][count];monthly=p.monthly;installation=p.installation;lines=[count+' robot(s) tondeuse(s)','Surface indicative : '+($('surface').value||'à préciser')+' m²'];$('options').textContent='Installation : '+money(installation)+' '+(ttc?'TTC':'HT')+' en supplément, une seule fois.';}
const mode=ttc?'TTC':'HT';$('price').textContent=money(monthly)+' / mois '+mode;$('equipment').textContent=lines.join(' · ')+' · '+d+' mois';$('total').textContent='Total sur '+d+' mois'+(installation?' avec installation':'')+' : '+money(monthly*d+installation)+' '+mode+' (TVA 20 %).';$('ttc').setAttribute('aria-pressed',String(ttc));$('ht').setAttribute('aria-pressed',String(!ttc));$('ttc').className=ttc?'active':'secondary';$('ht').className=ttc?'secondary':'active';const body=['Bonjour, je souhaite une étude pour mon projet '+kind+'.','Prénom : '+$('leadFirstName').value,'Nom : '+$('leadName').value,'Téléphone : '+($('leadPhone').value||'Non renseigné'),'Établissement : '+($('leadCompany').value||'Non renseigné'),'E-mail : '+$('leadEmail').value,'Commune : '+$('leadCity').value,...lines,'Engagement : '+d+' mois','Estimation indicative : '+money(monthly)+' / mois '+mode,installation?'Installation : '+money(installation)+' '+mode:'', $('total').textContent].filter(Boolean).join('\n');$('send').href='mailto:sachalecoupdavance@gmail.com?subject='+encodeURIComponent('Demande d’étude '+kind+' — Le Coup d’Avance')+'&body='+encodeURIComponent(body);}
if(kind==='sols'){populate('zones',200,1);populate('hotQty',1,0,0);populate('kitQty',1,0,0)}else populate('robots',50,1);
document.querySelectorAll('#quote select,#quote input').forEach(el=>{el.addEventListener('change',render);el.addEventListener('input',render)});$('lead').addEventListener('submit',e=>{e.preventDefault();if(!validLead()||$('website').value)return;unlocked=true;$('clientName').textContent=$('leadFirstName').value+' — '+$('leadCity').value;render();$('gate').hidden=true;$('quote-result').hidden=false;if($('sim-controls'))$('sim-controls').hidden=false;sendEstimate();});$('ttc').onclick=()=>{document.querySelector('[data-tax=ttc]').click()};$('ht').onclick=()=>{document.querySelector('[data-tax=ht]').click()};$('print').onclick=()=>window.print();render();

window.addEventListener("taxchange",e=>{ttc=e.detail!=="ht";render()});

function validLead(){
 const email=$('leadEmail');email.value=email.value.trim();
 const good=/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.value);
 email.setCustomValidity(good?'':'Indiquez une adresse e-mail complète, par exemple nom@entreprise.fr.');
 for(const id of ['leadFirstName','leadName','leadCity']){const el=$(id);el.value=el.value.trim();el.setCustomValidity(el.value?'':'Ce champ est obligatoire.');}
 return $('lead').reportValidity();
}
function estimatePayload(){
 render();const recap=new URL($('send').href).searchParams.get('body')||'';
 return {name:($('leadFirstName').value+' '+$('leadName').value).trim(),email:$('leadEmail').value.trim(),telephone:$('leadPhone').value.trim()||'Non renseigné',commune:$('leadCity').value.trim(),etablissement:$('leadCompany').value.trim()||'Non renseigné',projet:kind,simulation:recap,_subject:'Votre estimation '+kind+' — Le Coup d’Avance',_template:'table',_cc:$('leadEmail').value.trim(),_replyto:$('leadEmail').value.trim(),_honey:$('website').value};
}
async function sendEstimate(){
 if(!unlocked||sending||!validLead())return;
 const payload=estimatePayload(),signature=JSON.stringify(payload),status=$('email-status');
 if(signature===lastSent){status.dataset.state='success';status.textContent='Cette configuration a déjà été transmise au service d’envoi. Modifiez une option pour envoyer une nouvelle estimation.';return;}
 sending=true;$('email-update').disabled=true;status.dataset.state='pending';status.textContent='Votre estimation est affichée. Transmission de la copie par e-mail en cours…';$('email-fallback').hidden=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetch('https://formsubmit.co/ajax/sachalecoupdavance@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
  const data=await response.json();
  if(!response.ok||!(data.success===true||data.success==='true')||/activat|confirm.*email|verify/i.test(String(data.message||'')))throw new Error('Service e-mail : '+response.status+' '+String(data.message||'Envoi non confirmé'));
  lastSent=signature;status.dataset.state='success';status.textContent='Votre estimation a été transmise au service d’envoi pour '+payload.email+', avec une copie au Coup d’Avance. Vérifiez aussi vos courriers indésirables.';
 }catch(error){
  console.warn('Transmission estimation',error.message);
  status.dataset.state='error';status.textContent='Votre estimation reste disponible et modifiable ici. L’envoi automatique n’a pas pu être confirmé. Réessayez ou utilisez votre messagerie ci-dessous.';$('email-fallback').hidden=false;
 }finally{clearTimeout(timer);sending=false;$('email-update').disabled=false;}
}
$('email-update').addEventListener('click',sendEstimate);
$('edit-contact').addEventListener('click',()=>{$('gate').hidden=false;$('leadFirstName').focus();});
for(const id of ['leadFirstName','leadName','leadCity','leadEmail'])$(id).addEventListener('input',()=>$(id).setCustomValidity(''));

if(kind==='sols'){$('organization').addEventListener('change',()=>{$('zones').value=$('organization').value;render()});$('zones').addEventListener('change',()=>{$('organization').value=String(Math.min(3,Number($('zones').value)))});}
