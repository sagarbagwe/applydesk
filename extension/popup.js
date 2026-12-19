const form = document.querySelector("form"),
  message = document.querySelector("[role=status]");
async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = new URL(tab.url);
  const supported =
    url.protocol === "https:" &&
    [
      "jobs.ashbyhq.com",
      "jobs.lever.co",
      "apply.workable.com",
      "boards.greenhouse.io",
      "job-boards.greenhouse.io",
      "job-boards.eu.greenhouse.io",
    ].includes(url.hostname);
  document.querySelector("#site").textContent = supported
    ? url.hostname
    : "Open an Ashby, Lever, Greenhouse or Workable application.";
  form.hidden = !supported;
  const { profile } = await chrome.storage.session.get("profile");
  for (const [key, value] of Object.entries(profile || {}))
    form.elements[key].value = value;
  document.querySelector("#clear").onclick = async () => {
    await chrome.storage.session.remove("profile");
    form.reset();
    message.textContent = "Cleared.";
  };
  if (!supported) return;
  form.onsubmit = async (e) => {
    e.preventDefault();
    try {
      const profile = Object.fromEntries(new FormData(form));
      await chrome.storage.session.set({ profile });
      const pdf = document.querySelector("#pdf").files[0];
      if (pdf && (pdf.type !== "application/pdf" || pdf.size > 5000000))
        throw Error();
      const data = pdf
        ? await new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(r.result.split(",")[1]);
            r.onerror = reject;
            r.readAsDataURL(pdf);
          })
        : "";
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: fill,
        args: [tab.url, profile, data],
      });
      message.textContent = result.result || "Check the page manually.";
    } catch {
      message.textContent =
        "Unable to fill. Check the form and use a PDF under 5 MB.";
    }
  };
}
function fill(expected, p, data) {
  if (location.href !== expected) return "Page changed. Reopen the assistant.";
  if (
    document.querySelector(
      'iframe[src*="captcha"],.g-recaptcha,.h-captcha,input[autocomplete="one-time-code"]',
    )
  )
    return "Security challenge detected. Skipped.";
  const fields = {
    "first name": p.first,
    "last name": p.last,
    "full name": [p.first, p.last].filter(Boolean).join(" "),
    email: p.email,
    "email address": p.email,
    phone: p.phone,
    "phone number": p.phone,
    linkedin: p.linkedin,
    "linkedin url": p.linkedin,
    "linkedin profile": p.linkedin,
    github: p.github,
    "github url": p.github,
  };
  let count = 0;
  for (const el of document.querySelectorAll("input")) {
    if (el.value || el.disabled || el.readOnly) continue;
    const label = (
      el.labels?.[0]?.innerText ||
      el.getAttribute("aria-label") ||
      el.name ||
      el.id
    )
      .toLowerCase()
      .replace(/[_-]/g, " ")
      .replace(/[*:]/g, "")
      .trim();
    if (!el.getClientRects().length) continue;
    if (
      data &&
      el.type === "file" &&
      /^(resume|résumé|cv|upload resume|resume\/cv)$/.test(label)
    ) {
      const list = new DataTransfer();
      list.items.add(
        new File(
          [Uint8Array.from(atob(data), (c) => c.charCodeAt(0))],
          "resume.pdf",
          { type: "application/pdf" },
        ),
      );
      el.files = list.files;
      data = "";
    } else if (
      Object.hasOwn(fields, label) &&
      fields[label] &&
      ["email", "tel", "url", "text"].includes(el.type)
    ) {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(el, fields[label]);
    } else continue;
    for (const event of ["input", "change"])
      el.dispatchEvent(new Event(event, { bubbles: true }));
    count++;
  }
  return (
    count + " fields filled. Check all fields and the résumé before submitting."
  );
}
init().catch(
  () => (message.textContent = "Open a supported job application first."),
);
