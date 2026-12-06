const required = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Copy backend/.env.example to backend/.env and fill it in.`
    );
  }
  return value;
};

module.exports = {
  jwtSecret: required('JWT_SECRET'),
};
