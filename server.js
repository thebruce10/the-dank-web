import express from "express";
import path from "path";
import db from "siennasql";
import crypto from "crypto-js"
import session from "express-session";
import pinoHTTP from "pino-http";
import logger from "./logger.js";

const __dirname = import.meta.dirname;

const app = express();

db.connect("the-dank-web.db"); // Connect to the database

const port = process.env.NODE_PORT || 3000;


function createHash(plainText) {
    let hash = crypto.SHA256(plainText).toString();
    return hash;
}



// Logging
app.use(
    pinoHTTP({
        logger, //for the log file
        customSuccessMessage: (req, res, responseTime)=> { //for the console log
            let date = new Date().toISOString();
            let logLine = `[${date}] ${req.socket.remoteAddress.replace("::ffff:", "").replace("::1", "127.0.0.1")} "${req.method} ${req.url}" ${res.statusCode} - ${responseTime}ms`;
            console.log(logLine);
            return logLine;
        },
        customErrorMessage: (req, res, err)=> { //for the console log
            let date = new Date().toISOString();
            let logLine = `[${date}] ${req.socket.remoteAddress.replace("::ffff:", "").replace("::1", "127.0.0.1")} "${req.method} ${req.url}" ${res.statusCode} - Error: ${err.message}`;
            console.log(logLine);
            return logLine;
        },
    })
);


// Set the folder for the static files
app.use(express.static(path.join(__dirname, "public")));

app.use(
    express.urlencoded(
        {extended:true}
    )
);


// set up the session cookie
app.use(
    session(
        {
            secret: "notabiscuit_dasg54as41g6sdv",
            resave: false,
            saveUninitialized: true,
            cookie: {
                maxAge: 1000 * 60 * 60 * 24 // 1000 milliseconds * 60 seconds * 60 minutes * 24 hours
            }
        }
    )
);


// Check if the user is logged in
let checkLogin = (req, res, next)=> {
    if (req.session.userID === undefined) {
        res.status(401).redirect("/login.html");
        return;
    }

    next();
}


// Redirect the user to pages from root
app.all(
    "/",
    (req, res)=> {

        res.redirect("/register.html");
        
    }
);


app.all(
    "/register",
    (req, res)=> {
        let username = req.body.username;
        let email = req.body.email;
        let password = req.body.password;
        let passwordConfirm = req.body.passwordConfirm;

        if (password !== passwordConfirm || username === "" || password === "") {
            res.send("Registration failed.");
            return;
        }

        let hashedPassword = createHash(password);

        db.run(
            "INSERT INTO USERS(USERNAME, EMAIL, PASSWORD, ADMIN) VALUES (?, ?, ?, ?);",
            [username, email, hashedPassword, false]
        );

        res.redirect("/login.html");


    }
)


app.all(
    "/login",
    (req, res)=> {
        let username = req.body.username;
        let password = req.body.password;

        let hashedPassword = createHash(password);

        let check = db.run(
            "SELECT * FROM USERS WHERE USERNAME = ? AND PASSWORD = ?;",
            [username, hashedPassword]
        );

        if (check.length === 1) {
            req.session.userID = check[0].ID;

            res.redirect("/post-meme.html");
        } else {
            res.send("Login failed.");
        }
    }
);


// Delete account
app.all(
    "/deleteAccount",
    checkLogin,
    (request, response)=> {
        let userID = request.session.userID;


        db.run(
            "DELETE FROM USERS WHERE ID =?;",
            [userID]
        );


        response.redirect("/logout");

        
    }
);


// Logout
app.all(
    "/logout",
    (request, response)=> {
        request.session.destroy();


        response.redirect("/login.html");
        

        
    }
);


app.all(
    "/post-meme.html",
    checkLogin,
    (req, res)=> {
        res.sendFile(path.join(__dirname, "protected", "user", "post-meme.html"));
    }
);


app.all(
    "/postMeme",
    checkLogin,
    (req, res)=> {
        let title = req.body.title;
        let meme = req.body.meme;

        let userID = req.session.userID;
        let posted = Date.now();

        db.run(
            "INSERT INTO MEMES(USER_ID, POSTED, TITLE, MEME, REPORTED) VALUES (?, ?, ?, ?, ?);",
            [userID, posted, title, meme, false]
        );

        res.send("Meme posted successfully.");
        
    }
);





app.all(
    "/loggedIn",
    (req, res)=> {
        let userID = req.session.userID;

        let responseMessage;

        if (userID === undefined) {
            responseMessage = {
                loggedIn: false
            };
        } else {

            let data = db.run(
                "SELECT ID, USERNAME FROM USERS WHERE ID =?",
                [userID]
            );

            responseMessage = {
                loggedIn: true,
                responseData: data
            }
        }

        res.json(responseMessage);
    
    }
);


app.all(
    "/meme",
    (req, res)=> {
        let id = req.query.id;


        let data = db.run(
            "SELECT MEMES.ID, USER_ID, USERNAME, TITLE, MEME, POSTED, REPORTED FROM MEMES JOIN USERS ON USERS.ID = USER_ID WHERE MEMES.ID =?;",
            [id]
        );

        res.json(data);
    }
);


// :)
app.listen(
    port,
    // "127.0.0.1",
    ()=> {
        console.log("Running server on port " + port);
    }
);