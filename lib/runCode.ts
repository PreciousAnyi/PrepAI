export type TestResult = { passed: boolean; actual?: string; error?: string };
export type RunResult = {
  results: TestResult[];
  logs: string[];
  /** Set when the code couldn't run at all. */
  error?: string;
};

const TIME_LIMIT = 4000;

/** Runs in a worker. Kept as a function so it is type-checked and linted. */
function runInWorker() {
  const logs: string[] = [];
  const show = (value: unknown) =>
    typeof value === "string" ? value : (JSON.stringify(value) ?? String(value));
  console.log = (...values: unknown[]) => {
    if (logs.length < 50) logs.push(values.map(show).join(" ").slice(0, 500));
  };

  const same = (a: unknown, b: unknown): boolean => {
    if (Object.is(a, b) || a === b) return true;
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) < 1e-9;
    if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
    const keys = Object.keys(x);
    return keys.length === Object.keys(y).length && keys.every((key) => key in y && same(x[key], y[key]));
  };

  self.onmessage = async ({ data }) => {
    const { code, functionName, tests } = data;
    try {
      const run = new Function(
        `${code}\n;return typeof ${functionName} === "function" ? ${functionName} : null;`
      )();
      if (!run) throw new Error(`We couldn't find a function called ${functionName}.`);

      const results = [];
      for (const { args, expected } of tests) {
        try {
          const actual = await run(...JSON.parse(args));
          results.push({ passed: same(actual, JSON.parse(expected)), actual: show(actual) });
        } catch (error) {
          results.push({ passed: false, error: String(error) });
        }
      }
      self.postMessage({ results, logs });
    } catch (error) {
      self.postMessage({ results: [], logs, error: String(error) });
    }
  };
}

/**
 * Runs code against tests without trusting it. It runs in a worker inside a
 * sandboxed frame: it can't see this page, its cookies or the network, and an
 * endless loop is stopped instead of freezing the tab.
 */
export function runTests(code: string, functionName: string, tests: CodeTest[]): Promise<RunResult> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.hidden = true;
    // Escaping "<" keeps the code from closing the script tag early.
    const source = JSON.stringify(`(${runInWorker})()`).replace(/</g, "\\u003c");
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">
<script>
  onmessage = ({ data }) => {
    const reply = (result) => parent.postMessage(result, "*");
    try {
      const worker = new Worker(URL.createObjectURL(new Blob([${source}], { type: "text/javascript" })));
      worker.onmessage = (event) => reply(event.data);
      worker.onerror = (event) => reply({ results: [], logs: [], error: event.message || "Your browser couldn't run the code." });
      worker.postMessage(data);
    } catch (error) {
      reply({ results: [], logs: [], error: String(error) });
    }
  };
</script>`;

    const finish = (result: RunResult) => {
      clearTimeout(timer);
      removeEventListener("message", receive);
      frame.remove(); // Also ends the worker.
      resolve(result);
    };
    const receive = (event: MessageEvent) => {
      if (event.source === frame.contentWindow) finish(event.data as RunResult);
    };
    const timer = setTimeout(
      () => finish({ results: [], logs: [], error: "Your code took too long. Check for a loop that never ends." }),
      TIME_LIMIT
    );

    addEventListener("message", receive);
    frame.onload = () => frame.contentWindow?.postMessage({ code, functionName, tests }, "*");
    document.body.append(frame);
  });
}
