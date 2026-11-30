import Pusher from 'pusher';

// Ex 2.2: client Pusher phía server, tạo lười để test và seed không cần key.
let pusher;

export function getPusher() {
  pusher ??= new Pusher({
    appId: process.env.PUSHER_APP_ID,
    key: process.env.PUSHER_KEY,
    secret: process.env.PUSHER_SECRET,
    cluster: process.env.PUSHER_CLUSTER,
    useTLS: true,
  });
  return pusher;
}
