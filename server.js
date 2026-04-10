const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const webpush = require('web-push');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(express.json());
app.use(express.static('public'));

// 🔐 VAPID ключи (из Render ENV)
webpush.setVapidDetails(
  'mailto:test@test.com',
  process.env.VAPID_PUBLIC,
  process.env.VAPID_PRIVATE
);

// базы
let users = {};
let chats = {};
let online = {};
let subs = [];

// чат id
function chatId(a,b){
  return [a,b].sort().join('_');
}

// пуш
function sendPush(text){
  subs.forEach(sub=>{
    webpush.sendNotification(sub, JSON.stringify({
      title: "Новое сообщение",
      body: text
    })).catch(()=>{});
  });
}

// подписка
app.post('/subscribe',(req,res)=>{
  subs.push(req.body);
  res.json({ok:true});
});

// сокеты
io.on('connection',(socket)=>{

  socket.on('auth',(user)=>{
    users[user.id] = user;
    online[socket.id] = user.id;

    io.emit('users', Object.values(users));
    io.emit('online', Object.values(online));
  });

  socket.on('disconnect',()=>{
    delete online[socket.id];
    io.emit('online', Object.values(online));
  });

  socket.on('open',(data)=>{
    const id = chatId(data.a,data.b);
    socket.emit('chat:'+id, chats[id] || []);
  });

  socket.on('msg',(data)=>{
    const id = chatId(data.from,data.to);

    if(!chats[id]) chats[id] = [];

    chats[id].push(data);

    io.emit('chat:'+id, chats[id]);

    if(data.text){
      sendPush(data.text);
    }
  });

});

// запуск
const PORT = process.env.PORT || 3000;
server.listen(PORT,()=>console.log('server started'));
