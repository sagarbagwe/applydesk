import { JSDOM } from "jsdom";
import { createServer } from "vite";
import { test } from "node:test";
import assert from "node:assert/strict";
test("queue to recorded application and undo", async () => {
  const server = await createServer({
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false },
    appType: "custom",
  });
  try {
    const { window } = new JSDOM(
      '<aside></aside><main></main><dialog></dialog><div id="toast"></div>',
      { url: "https://localhost" },
    );
    Object.assign(globalThis, {
      FormData: window.FormData,
      document: window.document,
      localStorage: window.localStorage,
    });
    const dialog = document.querySelector("dialog");
    dialog.showModal = () => (dialog.open = true);
    dialog.close = () => (dialog.open = false);
    await server.ssrLoadModule("/main.js");
    const click = (a) =>
      document.querySelector('[data-action="' + a + '"]').click();
    const count = () => document.querySelectorAll("strong")[2].textContent;
    click("save0");
    click("tab1");
    click("view0");
    click("confirm");
    click("record");
    assert.equal(count(), "0");
    document.querySelector("#proof").value = "Example success message";
    click("record");
    assert.equal(count(), "1");
    click("tab2");
    click("view0");
    click("undo");
    assert.equal(count(), "0");
    click("cv");
    document.querySelector("#resume").value =
      "Created Java APIs for a billing platform.";
    click("store");
    click("tab0");
    click("view0");
    click("draft");
    assert.match(document.querySelector("#letter").value, /billing platform/);
    click("close");
    click("add");
    const form = document.querySelector("form");
    form.elements.company.value = "Test";
    form.elements.title.value = "Engineer";
    form.elements.url.value = "https://example.com/job";
    form.requestSubmit();
    assert.equal(JSON.parse(localStorage.jobs).length, 101);
    window.close();
  } finally {
    await server.close();
  }
});
