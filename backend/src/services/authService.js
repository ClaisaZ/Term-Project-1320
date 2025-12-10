import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { readDb, writeDb } from "../../database/database.js";

const JWT_SECRET = "secret";

export default {
  async register({ username, password, profilePicture }) {
    // TODO: get ahold of the db using readDb();
    const db = await readDb();
    // TODO: check if there is an existing user with the same username
    let existingUser = null;
    // let foundUser = db.users.find(user => user.username === username)

    for(const user of db.users){
      if(user.username === username){
        existingUser = user;
        break;
      }
    }
    // TODO: if there is, do the following:
    //       - construct a new Error("Username already taken");
    //       - set the statusCode of that error object to 400
    //       - throw the err
    if(existingUser){
      const err = new Error("Username already in existence.");
      err.statusCode = 400;
      throw err;
    }
    // TODO: otherwise, create a user object. A user has:
    //       - id: a random string-based id (crypto.randomUUID())
    //       - username: a username
    //       - password: a password
    //       - profilePicture: their profile pic string or an empty string if no picture.
    const newUser = {
      id: crypto.randomUUID(),
      username: username,
      password: password,
      profilePicture: profilePicture || ""
    };
    // TODO:  push this user object into db.users
    db.users.push(newUser);
    // TODO:  call the writeDb(db) operation to save changes.
    await writeDb(db);
    // TODO:  return the user object but without their password  (only id, username, profilePicture)
    return {
      id: newUser.id,
      username: newUser.username,
      profilePicture: newUser.profilePicture  
    };
  },

  async login({ username, password }) {
    // TODO: get ahold of the db using readDb();
    const db = await readDb();
    // TODO: check the database for a user with a matching username and password
    let userNameIsReal = null;

    for (const user of db.users){
      if (user.username === username){
        userNameIsReal = user;
        break;
      }
    }
    // TODO: if there is no user:
    //       - construct a new Error("Invalid username or password");
    //       - set the statusCode of that error object to 401
    //       - throw the err
    if(!userNameIsReal || userNameIsReal.password !== password){
      const err = new Error("Invalid username or password")
      err.statusCode = 401;
      throw err;
    }
    // TODO: otherwise, create a login token. I'll help you out with this one:
    // const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: "1h" })
    const token = jwt.sign(
      { userId: userNameIsReal.id, username: userNameIsReal.username },
      JWT_SECRET,
      { expiresIn: "1h"}
    );
    // TODO:  return an object that contains 2 things:
    //  - token
    //  - user : { id: user.id, username: user.username, profilePicture: user.profilePicture }

    return {
      token,
      user: {
        id: userNameIsReal.id,
        username: userNameIsReal.username,
        profilePicture: userNameIsReal.profilePicture
      }
    };
  },
};
