const User = require("../../models/User");
const { signToken } = require("../../utils/token");

let counter = 0;

// Creates a user directly in the DB (register can't create admins) and returns a valid token.
const createUserWithToken = async (role = "user") => {
  counter += 1;
  const user = await User.create({
    name: `Test ${role}`,
    email: `${role}${counter}@example.com`,
    password: "Passw0rd!",
    role,
  });
  return { user, token: signToken(user) };
};

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { createUserWithToken, bearer };