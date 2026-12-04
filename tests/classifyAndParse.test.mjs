import { describe, it } from "node:test";
import { classifyAndParse, MANUAL_REVIEW_RESULT } from "../server.mjs"
import assert from "node:assert/strict";

describe("classifyAndParse", () => {
  it("Returns manual review status on timeout", async () => {
    const result = await classifyAndParse("[timeout]")
    assert.deepStrictEqual(result, MANUAL_REVIEW_RESULT);
  });

  it("Returns manual review status on invalid input", async () => {
    const result = await classifyAndParse(5)
    assert.deepStrictEqual(result, MANUAL_REVIEW_RESULT);
  });

  it("Returns manual review status on invalid topic", async () => {
    const result = await classifyAndParse("[bad-topic]")
    assert.deepStrictEqual(result, MANUAL_REVIEW_RESULT);
  });

  it("Returns manual review status on empty draft", async () => {
    const result = await classifyAndParse("[empty-draft]")
    assert.deepStrictEqual(result, MANUAL_REVIEW_RESULT);
  });
});
