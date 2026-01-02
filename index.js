const fs = require("node:fs");
const http = require("node:http");
const { json } = require("node:stream/consumers");

/*
 ============ 1 =================
 */

// const data = fs.createReadStream('./big.txt',{encoding:"utf8"})

// data.on('data',(chunk)=>{
//     console.log(chunk);
//     data.pause()

// setTimeout(() => {
//     data.resume()
// }, 2000);
// })

// data.on("end",()=>{

// console.warn('Finished reading file')
// })
// data.on("close",()=>{
//     console.log("Close File");

// })

// data.on("pause",()=>{

// })

// data.on("resume",
//     ()=>{}
// )

/*
 ============ 2 =================
 */

// const readStream = fs.createReadStream('./source.txt', { encoding: 'utf8' });
// const writeStream = fs.createWriteStream('./dest.txt');

// readStream.on('data', (chunk) => {
//   writeStream.write(chunk);
// });

// readStream.on('end', () => {
//   console.log('File copied using streams');
//   writeStream.end();
// });

/*
 ============ 3 =================
 */

// const zlib = require('node:zlib')
// const readStream = fs.createReadStream('./data.txt', { encoding: 'utf8' });
// const writeStream = fs.createWriteStream('./data.txt',{encoding:"utf8"})
// readStream.on('data',(chunk)=>{
//     console.log(chunk);

// })

// const gzip = zlib.createGzip()

// readStream.pipe(gzip).pipe(writeStream);

// writeStream.on('finish', () => {
//   console.log('File has been compressed successfully!');
// });

/*
 ============ Part2: Simple CRUD Operations Using HTTP =================
 */

const server = http.createServer((req, res) => {
  const { url, method } = req;
  console.log({url,method});
  
  /*
      ============== Creat User ===============
      */



if (url === "/user" && method === "POST") {

    let data = "";

    req.on("data", (chunk) => {
        data += chunk;
    });

    req.on("end", () => {

        if (!data) {
            res.writeHead(400, { "content-type": "application/json" });
            res.end(JSON.stringify({ message: "Empty body" }));
            return;
        }

        let newUser;
        try {
            newUser = JSON.parse(data); 
        } catch (err) {
            res.writeHead(400, { "content-type": "application/json" });
            res.end(JSON.stringify({ message: "Invalid JSON" }));
            return;
        }

        let oldData = [];
        try {
            const fileContent = fs.readFileSync("./users.json", "utf8");
            if (fileContent) oldData = JSON.parse(fileContent);
        } catch (err) {
            oldData = [];
        }

        const userExists = oldData.find(user => user.email === newUser.email);
        if (userExists) {
            res.writeHead(409, { "content-type": "application/json" });
            res.end(JSON.stringify({
                success: false,
                message: "User already exists"
            }));
            return;
        }

        oldData.push(newUser);

        try {
            fs.writeFileSync("./users.json", JSON.stringify(oldData, null, 2));

            res.writeHead(201, { "content-type": "application/json" });
            res.end(JSON.stringify({
                success: true,
                message: "User Created Successfully"
            }));
        } catch (error) {
            res.writeHead(500, { "content-type": "application/json" });
            res.end(JSON.stringify({ message: "Internal Server Error" }));
        }

    });
}



  /*
      ============== Update User ===============
      */
 else if (url.startsWith("/user/") && method === "PATCH") {
  const id = url.split("/")[2];
  let data = "";

  req.on("data", (chunk) => {
    data += chunk;
  });

  req.on("end", () => {
    try {
      // Read file
      let users = fs.readFileSync("./users.json", "utf8");
      users = JSON.parse(users);

      // Find user
      const userIndex = users.findIndex(user => user.id == id);

      if (userIndex === -1) {
        res.writeHead(404,{"content-type" : "application/json"})
        res.end(JSON.stringify({
          message: "User Not Found",
          success: false,
        }));
        return;
      }

      // Parse data 
      const updatedData = JSON.parse(data);

      // Update user
      Object.assign(users[userIndex], updatedData);

      // Save file
      fs.writeFileSync("./users.json", JSON.stringify(users));
               res.writeHead(200,{"content-type" : "application/json"})

      res.end(JSON.stringify({
        
        message: "Update User Successfully",
        success: true,
      }));

    } catch (error) {
              res.writeHead(404,{"content-type" : "application/json"})

      res.end(JSON.stringify({
        message: "Error",
        success: false,
        error: error.message
      }));
    }
  });
}
/*
  ============== Get User ===============
*/
else if (url === "/user" && method === "GET") {
  try {
    let users = fs.readFileSync("./users.json", "utf8");


    users = JSON.parse(users);

    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({
      success: true,
      users, 
    }));

  } catch (error) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({
      message: "Error",
      success: false,
      error: error.message,
    }));
  }
}

/*
  ============== Get User ID ===============
*/
else if (url.startsWith("/user/") && method === "GET") {
  const id = url.split("/")[2];

  try {
    // Read file
    let users = fs.readFileSync("./users.json", "utf8");
    users = JSON.parse(users);

    // Find user
    const user = users.find(user => user.id == id);

    if (!user) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({
        message: "User Not Found",
        success: false,
      }));
      return;
    }

    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({
      success: true,
      user,
    }));

  } catch (error) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({
      message: "Error",
      success: false,
      error: error.message,
    }));
  }
}
/*
  ============== Delete User ===============
*/
else if (url.startsWith("/user/") && method === "DELETE") {
  const id = url.split("/")[2];

  try {
    // Read file
    let users = fs.readFileSync("./users.json", "utf8");
    users = JSON.parse(users);

    // Find user index
    const userIndex = users.findIndex(user => user.id == id);

    if (userIndex === -1) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({
        message: "User Not Found",
        success: false,
      }));
      return;
    }

    // Delete user
    users.splice(userIndex, 1);

    // Save file
    fs.writeFileSync("./users.json", JSON.stringify(users));

    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({
      message: "User Deleted Successfully",
      success: true,
    }));

  } catch (error) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({
      message: "Error",
      success: false,
      error: error.message,
    }));
  }
}

})




/*
================ Part3: Node Internals (3 Grades): =======================

*/
//1-
//الـ Event Loop في Node.js هو آلية بتسمح لـ Node.js إنه ينفّذ عمليات غير متزامنة (Asynchronous) باستخدام ثريد واحد فقط.

//2-
//Event Loop
//تنفيذ عمليات I/O غير المتزامنة (زي File System و Networking)
//


//3-
/*
يتم إرسالها إلى Libuv

العمليات الخفيفة (زي Timers و Network) تُدار مباشرة بواسطة Event Loop

العمليات الثقيلة (زي File System و Crypto) تُنفّذ في Thread Pool

عند انتهاء العملية، يتم وضع الـ callback أو الـ promise في الـ Queue

الـ Event Loop ينفّذها عندما يكون Call Stack فاضي
*/



//4-

/*
Call Stack: المكان اللي بيتنفّذ فيه كود JavaScript، وكل دالة بتتحط في الـ Stack لحد ما تخلص تنفيذها.

Event Queue: طابور بيحتوي على الـ callbacks والـ promises الجاهزة للتنفيذ بعد انتهاء العمليات غير المتزامنة.

Event Loop: الآلية اللي بتراقب الـ Call Stack، ولما يفضى تسحب المهام من الـ Event Queue وتحطها في الـ Call Stack للتنفيذ.
*/


//5-

/*
بيُستخدم في:

File System operations

Crypto

DNS

Compression

الحجم الافتراضي:

4 threads
*/


//6-
/*
Non-Blocking Code:
العمليات غير المتزامنة (زي I/O و Timers) بتتبعث لـ Libuv أو Thread Pool، والـ Event Loop يكمل تنفيذ باقي الكود بدون انتظار. لما العملية تخلص، نتيجتها ترجع في Queue وتتنفّذ لاحقًا.

Blocking Code:
أي كود تقيل أو عمليات متزامنة (زي fs.readFileSync أو loop كبيرة) بيقف في Call Stack ويمنع الـ Event Loop من تنفيذ أي مهام تانية.
*/








const port = 3000;
server.listen(port, () => {
  console.log("Server Running on Port : ", port);
});
