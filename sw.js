/* OP Gains service worker: works offline (gym basements) and loads fast on weak signal. */
var C='opgains-v2',CORE=['./','index.html','ilf.js','manifest.json','icon-192.png','icon-512.png','icon-180.png'];
var EXT=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/)/;
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}))}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!=C}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
function put(req,r){if(r&&(r.ok||r.type=='opaque')){var cp=r.clone();caches.open(C).then(function(c){c.put(req,cp)})}return r}
function cached(req,nav){return caches.match(req,{ignoreSearch:true}).then(function(m){return m||(nav?caches.match('index.html'):undefined)})}
self.addEventListener('fetch',function(e){var q=e.request;if(q.method!='GET')return;var u=q.url,same=new URL(u).origin==location.origin;
 if(!same){if(!EXT.test(u))return;
  // fonts and the Firebase library: from the phone first, refresh in the background
  e.respondWith(caches.match(q).then(function(m){var net=fetch(q).then(function(r){return put(q,r)}).catch(function(){return m});return m||net}));return}
 var nav=q.mode=='navigate';
 // our own files: network first, but if the signal is slow (over 3.5 s) or gone, open the saved copy
 e.respondWith(new Promise(function(res){var done=0,net=fetch(q).then(function(r){return put(q,r)});
  var t=setTimeout(function(){cached(q,nav).then(function(m){if(m&&!done){done=1;res(m)}})},3500);
  net.then(function(r){clearTimeout(t);if(!done){done=1;res(r)}}).catch(function(){clearTimeout(t);cached(q,nav).then(function(m){if(!done){done=1;res(m||Response.error())}})})}))});
