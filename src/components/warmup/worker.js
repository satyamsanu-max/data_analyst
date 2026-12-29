import initSqlJs from "sql.js/dist/sql-wasm-browser.js";
const url = new URL("sql.js/dist/sql-wasm-browser.wasm", import.meta.url).href;
import { grade, query } from "./judge.js";

const engine = initSqlJs({ locateFile: () => url });
self.onmessage = async ({ data }) => {
  const { problem, sql, sources, mode } = data;
  try {
    const SQL = await engine;
    self.postMessage(mode === "submit" ? grade(SQL, problem, sql) : { result: query(SQL, sources, sql) });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
