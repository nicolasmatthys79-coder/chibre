(()=>{
 document.addEventListener('DOMContentLoaded',()=>{
 const trigger=document.getElementById('menuToggle');if(!trigger)return;
 trigger.querySelector('.menu-dots').textContent='⚙';trigger.setAttribute('aria-label','Paramètres');
 const page=document.createElement('dialog');page.id='settingsPage';page.className='settings-page';page.setAttribute('aria-label','Paramètres');
 page.innerHTML=`<div class="settings-heading"><button type="button" class="settings-back" aria-label="Retour">←</button></div><button type="button" class="settings-row settings-language"><span class="settings-icon">◎</span><strong>Langue</strong><span>🇫🇷 🇩🇪 🇮🇹 🇬🇧</span><b>›</b></button><div class="settings-languages" hidden></div><section class="settings-section"><h2>Affichage</h2><div class="settings-rows"></div></section><a class="settings-row settings-help" href="./comment-ca-marche.html"><span class="settings-icon">ⓘ</span><strong>Comment ça marche ?</strong><b>›</b></a><section class="settings-section settings-privacy" aria-labelledby="settingsPrivacyTitle"><button type="button" class="settings-privacy-toggle" id="settingsPrivacyTitle" aria-expanded="false" aria-controls="settingsPrivacyText">Protection des données</button><div id="settingsPrivacyText" hidden><p>Les prénoms, scores, parties et réglages restent enregistrés sur votre appareil. Ils ne sont pas transmis au développeur. Aucun compte, publicité ou suivi publicitaire n’est nécessaire.</p><p>Vous pouvez supprimer les parties dans l’historique ou effacer les données de l’application dans les réglages de votre appareil.</p><a href="./confidentialite.html">Consulter la politique de confidentialité</a></div></section><small class="settings-version"></small>`;
 document.body.appendChild(page);page.querySelector('.settings-back').onclick=()=>page.close();
 const privacyToggle=page.querySelector('.settings-privacy-toggle'),privacyText=page.querySelector('#settingsPrivacyText');
 const privacyPage=document.createElement('dialog');privacyPage.id='privacySettingsPage';privacyPage.className='settings-page privacy-settings-page';privacyPage.setAttribute('aria-label','Protection des données');
 privacyPage.innerHTML='<div class="settings-heading"><button type="button" class="settings-back" aria-label="Retour">←</button></div><h1>Protection des données</h1>';
 privacyText.hidden=false;privacyPage.appendChild(privacyText);document.body.appendChild(privacyPage);
 privacyPage.querySelector('.settings-back').onclick=()=>privacyPage.close();
 privacyToggle.removeAttribute('aria-expanded');privacyToggle.setAttribute('aria-haspopup','dialog');privacyToggle.setAttribute('aria-controls','privacySettingsPage');
 privacyToggle.onclick=()=>{if(!privacyPage.open)privacyPage.showModal();};
 const rows=page.querySelector('.settings-rows');
 function row(icon,label,action,status){
  const b=document.createElement('button');b.type='button';b.className='settings-row';
  const i=document.createElement('span');i.className='settings-icon';if(icon.includes('♠'))i.classList.add('settings-spades');if(icon==='Aa')i.classList.add('settings-font-icon');i.textContent=icon;
  const l=document.createElement('strong');l.textContent=label;const end=document.createElement('span');end.className=status?'settings-switch':'settings-value';
  b.append(i,l,end);if(status){b.setAttribute('role','switch');b.dataset.switch='true';}
  b.onclick=()=>{action();refresh();};rows.appendChild(b);return{b,end,status};
 }
 const controls=[];
 controls.push(row('♙','Qui fait Atout ?',()=>document.querySelector('.trump-menu-choice').click(),()=>document.querySelector('.trump-menu-choice').getAttribute('aria-pressed')==='true'));
 controls.push(row('♠♠','Inscrire pts doublés',()=>document.getElementById('enterDoubleChoice').click(),()=>document.getElementById('enterDoubleChoice').getAttribute('aria-pressed')==='true'));
 controls.push(row('♠♠','Doubler pts à l’affichage',()=>document.getElementById('displayDoubleChoice').click(),()=>document.getElementById('displayDoubleChoice').getAttribute('aria-pressed')==='true'));
 const font=row('Aa','Taille de police',()=>document.querySelector('.font-size-choice').click());
 controls.push(row('☾','Mode sombre',()=>document.getElementById('darkModeToggle').click(),()=>document.documentElement.dataset.theme==='dark'));
 const standby=row('☼','Mode veille',()=>window.openStandbySettings());standby.end.textContent='›';
 // Conserver aussi le réglage existant des numéros de plis.
 controls.push(row('≡','N° des plis dans l’ardoise',()=>document.querySelector('.rounds-menu-choice').click(),()=>document.querySelector('.rounds-menu-choice').getAttribute('aria-pressed')==='true'));
 const languages=page.querySelector('.settings-languages');
 for(const original of document.querySelectorAll('#languageList button')){const b=document.createElement('button');b.type='button';b.textContent=original.textContent;b.onclick=()=>{original.click();languages.hidden=true;};languages.appendChild(b);}
 page.querySelector('.settings-language').onclick=()=>{languages.hidden=!languages.hidden;};
 function refresh(){for(const c of controls){const on=c.status();c.b.setAttribute('aria-checked',String(on));}font.end.textContent=(document.querySelector('.font-size-percent')?.textContent||'100 %')+' ›';page.querySelector('.settings-version').textContent=document.querySelector('.menu-version')?.textContent||'';}
 trigger.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();if(typeof closeLanguageMenu==='function')closeLanguageMenu();refresh();if(!page.open)page.showModal();},{capture:true});
 new MutationObserver(refresh).observe(document.getElementById('languageChoices'),{subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-checked'],characterData:true,childList:true});

 });
})();