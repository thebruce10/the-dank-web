import db from "siennasql";

db.connect("the-dank-web.db");

db.run("ALTER TABLE USERS ADD (ABOUT VARCHAR(1024), PFP VARCHAR(1024));");