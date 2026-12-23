/* Push notifications (patch211): Firebase Messaging background handler, so a coach-chat
   push is shown even when the app is closed. The config is the app's public web config
   (the same values as in the app code). If the messaging library cannot load, the
   offline cache below keeps working exactly as before. */
try {
  importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js');
  firebase.initializeApp({apiKey:'AIzaSyABrhL8mSDAzQUjSVYiZQTvoXJdz511LE0',authDomain:'opgains-aecc0.firebaseapp.com',projectId:'opgains-aecc0',storageBucket:'opgains-aecc0.firebasestorage.app',messagingSenderId:'716906006764',appId:'1:716906006764:web:8f53f3112124650352bdc9'});
  firebase.messaging().onBackgroundMessage(function(payload){
    var n=(payload&&payload.notification)||{};
    return self.registration.showNotification(n.title||'OP Gains',{body:n.body||'💬 הודעה חדשה בצ׳אט',icon:'icon-192.png',tag:'opg-chat',data:{url:'./'}});
  });
} catch(e) { /* messaging is optional - never break the offline cache */ }
self.addEventListener('notificationclick',function(e){e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if('focus' in list[i])return list[i].focus()}
    if(clients.openWindow)return clients.openWindow((e.notification.data&&e.notification.data.url)||'./');
  }))});
/* OP Gains service worker: works offline (gym basements) and loads fast on weak signal. */
var C='opgains-v2',CORE=['./','index.html','ilf.js','manifest.json','icon-192.png','icon-512.png','icon-180.png'];
var EXT=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/)/;
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}))}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!=C}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
function put(req,r){if(r&&(r.ok||r.type=='opaque')){var cp=r.clone();caches.open(C).then(function(c){c.put(req,cp)})}return r}
function cached(req,nav){return caches.match(req,{ignoreSearch:true}).then(function(m){return m||(nav?caches.match('index.html'):undefined)})}
self.addEventListener('fetch',function(e){var q=e.request;if(q.method!='GET')return;var u=q.url,same=new URL(u).origin==location.origin;
 if(same&&/\.mp4$/.test(new URL(u).pathname))return; // demo clips: straight from the network, videos need byte ranges
 if(!same){if(!EXT.test(u))return;
  // fonts and the Firebase library: from the phone first, refresh in the background
  e.respondWith(caches.match(q).then(function(m){var net=fetch(q).then(function(r){return put(q,r)}).catch(function(){return m});return m||net}));return}
 var nav=q.mode=='navigate';
 // our own files: network first, but if the signal is slow (over 3.5 s) or gone, open the saved copy
 e.respondWith(new Promise(function(res){var done=0,net=fetch(q).then(function(r){return put(q,r)});
  var t=setTimeout(function(){cached(q,nav).then(function(m){if(m&&!done){done=1;res(m)}})},3500);
  net.then(function(r){clearTimeout(t);if(!done){done=1;res(r)}}).catch(function(){clearTimeout(t);cached(q,nav).then(function(m){if(!done){done=1;res(m||Response.error())}})})}))});
