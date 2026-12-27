const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const routes={"/":"index.html","/styles.css":"styles.css","/app.js":"app.js","/src/twin.js":"src/twin.js"};
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8"};
http.createServer((req,res)=>{const target=routes[new URL(req.url,"http://localhost").pathname];if(!target){res.writeHead(404);return res.end("Not found")}res.setHeader("Content-Type",mime[path.extname(target)]);fs.createReadStream(path.join(__dirname,target)).pipe(res)}).listen(process.env.PORT||8080,()=>console.log("Motor Sentinel: http://localhost:"+(process.env.PORT||8080)));
