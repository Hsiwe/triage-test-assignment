import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { classify } from "./mock-ai.mjs";
import { isNonEmptyString, fulfillWithTimeLimit } from "./utils.mjs";

const html = await readFile(new URL("./index.html", import.meta.url));

export const MANUAL_REVIEW_RESULT = { "status": "manual_review", "topic": null, "draft": null };

function createInvalidInputResponse(response) {
  return json(response, 400, { status: "invalid_input" });
}

function parseModelResponse(modelResponse) {
  const allowedTopics = ["delivery", "pricing", "other"];


  if (!allowedTopics.includes(modelResponse.topic)) return { ...MANUAL_REVIEW_RESULT };
  if (!isNonEmptyString(modelResponse.draft)) return { ...MANUAL_REVIEW_RESULT };

  return modelResponse;
}

export async function classifyAndParse(text) {
  try {
    const classifyResponse = JSON.parse(await fulfillWithTimeLimit(300, classify(text)));

    return parseModelResponse(classifyResponse);
  } catch (e) {
    console.error(e);
    return { ...MANUAL_REVIEW_RESULT };
  }
}

function json(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

async function handleTriage(request, response) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const { text } = JSON.parse(Buffer.concat(chunks).toString("utf8"));

  const isTextValid = isNonEmptyString(text);
  if (!isTextValid) return createInvalidInputResponse(response);

  const result = await classifyAndParse(text);
  return json(response, 200, { status: "ready", ...result });
}

createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(html);
    return;
  }
  if (request.method !== "POST" || request.url !== "/api/triage") {
    return json(response, 404, { status: "not_found" });
  }
  try {
    await handleTriage(request, response);
  } catch (e) {
    console.error(e);
    json(response, 500, { status: "server_error" });
  }
}).listen(Number(process.env.PORT || 3000), "127.0.0.1");
