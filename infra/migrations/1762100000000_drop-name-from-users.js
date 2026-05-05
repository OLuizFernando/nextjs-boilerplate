exports.up = (pgm) => {
  pgm.dropColumns("users", ["name"]);
};

exports.down = false;
