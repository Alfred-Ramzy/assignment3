# Part 1 - Node Internals

## 1. What is the Node.js Event Loop?
The event loop is the thing that lets node do non blocking work even though javascript is single threaded.
It keeps checking if the call stack is empty, and if it is empty it takes the next callback from the queues and puts it on the stack to run.
It works in phases: timers (setTimeout, setInterval) -> pending callbacks -> poll (I/O) -> check (setImmediate) -> close callbacks.
Between the phases node runs the microtasks first (process.nextTick then promises).

## 2. What is Libuv and What Role Does It Play in Node.js?
Libuv is a C library that node uses under the hood.
It gives node the event loop and the thread pool, and it handles the async I/O like files, network, dns, timers.
So when we read a file, node asks libuv to do it, and libuv tells node when it is done so the callback can run.
It also makes node work the same on windows, linux and mac.

## 3. How Does Node.js Handle Asynchronous Operations Under the Hood?
When we call an async function (like fs.readFile) node does not wait for it.
It sends the work to libuv:
- network stuff is handled by the operating system itself (epoll / kqueue / IOCP)
- file system, crypto, zlib, dns.lookup go to the libuv thread pool
When the work finishes, its callback is added to the queue, and the event loop runs it when the call stack is empty.
Meanwhile the main thread keeps running the rest of the code.

## 4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?
- **Call Stack**: where the functions run now. Last in first out. Only one thing runs at a time.
- **Event Queue (callback queue)**: where the callbacks of finished async tasks wait for their turn.
- **Event Loop**: the one that watches both, when the stack is empty it moves the next callback from the queue to the stack.

## 5. What is the Node.js Thread Pool and How to Set the Thread Pool Size?
The thread pool is a group of threads from libuv that do the heavy work that can't be done async by the OS, like fs, crypto (pbkdf2, scrypt), zlib and dns.lookup.
The default size is 4 threads.
We can change it with the environment variable `UV_THREADPOOL_SIZE` (max 1024):

```bash
# linux / mac
UV_THREADPOOL_SIZE=8 node index.js

# windows powershell
$env:UV_THREADPOOL_SIZE=8; node index.js
```

or at the very top of the file before anything uses the pool:

```js
process.env.UV_THREADPOOL_SIZE = 8;
```

## 6. How Does Node.js Handle Blocking and Non-Blocking Code Execution?
- **Blocking code** runs on the main thread and node can't do anything else until it finishes, like `fs.readFileSync` or a big for loop. This stops all other requests.
- **Non blocking code** like `fs.readFile` or `fs.promises.readFile` is sent to libuv and node continues the next lines, then the callback runs later when the result is ready.

```js
// blocking
const data = fs.readFileSync("file.txt", "utf-8");
console.log(data);
console.log("after"); // waits for the file

// non blocking
fs.readFile("file.txt", "utf-8", (err, data) => {
  console.log(data);
});
console.log("after"); // prints first
```
So it is better to use non blocking code especially in a server.
