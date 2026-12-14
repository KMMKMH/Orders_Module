const { transformSync } = require("esbuild");

module.exports = {
    process(source) {
        return transformSync(source, { loader: "ts", format: "cjs" });
    },
};
