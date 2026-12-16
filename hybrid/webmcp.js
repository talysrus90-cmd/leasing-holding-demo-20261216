(function () {
  "use strict";
  const common = typeof module === "object";
  const finance = common ? require("./finance.js") : window.HybridFinance;
  const growth = common ? require("../lk-growth-v2.js") : window.LKGrowth;
  const discovery = common ? require("./discovery.js") : window.HybridDiscovery;
  const integer = (minimum, maximum) => ({ type: "integer", minimum, maximum });
  const object = properties => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
  const string = { type: "string" };
  const cents = integer(0, finance.maxAmount);
  const amountKeys = ["advanceMinor", "paymentsMinor", "buyoutMinor", "feesMinor"];
  const offer = object(Object.fromEntries(amountKeys.map(key => [key, cents])));
  const scenarios = object({ rate: integer(18, 26), monthly: integer(0, 999999999999),
    total: integer(0, 999999999999), excess: integer(0, 999999999999) });

  function exact(input, keys) {
    return input !== null && typeof input === "object" && !Array.isArray(input) &&
      Object.keys(input).length === keys.length && keys.every(key => Object.hasOwn(input, key));
  }

  function tools(corpus) {
    const entries = [
      {
        name: "calculate_leasing_scenarios",
        description: "Return five illustrative annuity estimates for business leasing. Inputs are rubles; output money is in kopecks.",
        inputSchema: object({ price: integer(500000, 150000000), advance: integer(25000, 73500000),
          term: { ...integer(12, 84), multipleOf: 6 }, type: integer(0, growth.TYPES.length - 1) }),
        outputSchema: object({ currency: { const: "RUB" }, unit: { const: "kopeck" },
          assumption: string, rows: { type: "array", items: scenarios, minItems: 5, maxItems: 5 } }),
        execute(input) {
          if (!exact(input, ["price", "advance", "term", "type"]) || !growth.valid(input)) {
            throw new RangeError("Invalid leasing calculation");
          }
          return { currency: "RUB", unit: "kopeck", assumption: "Illustrative rates; includes advance; excludes buyout and fees.",
            rows: finance.scenarios(input) };
        }
      },
      {
        name: "compare_leasing_offers",
        description: "Compare nominal total cash outflow for two offers with equal terms. All amounts are whole kopecks.",
        inputSchema: object({ offerA: offer, offerB: offer }),
        outputSchema: object({ currency: { const: "RUB" }, unit: { const: "kopeck" }, totalA: integer(0, finance.maxAmount * 4),
          totalB: integer(0, finance.maxAmount * 4), difference: integer(0, finance.maxAmount * 4),
          lower: { enum: ["A", "B", "tie"] } }),
        execute(input) {
          if (!exact(input, ["offerA", "offerB"]) || ![input.offerA, input.offerB].every(row => exact(row, amountKeys))) {
            throw new RangeError("Invalid leasing offer");
          }
          const result = finance.compare([input.offerA, input.offerB].map(row => amountKeys.map(key => row[key])));
          return { currency: "RUB", unit: "kopeck", totalA: result.totals[0], totalB: result.totals[1],
            difference: result.difference, lower: result.lower === null ? "tie" : ["A", "B"][result.lower] };
        }
      },
      {
        name: "find_leasing_services",
        description: "Find up to eight service pages in the Russian-language leasing catalog. Search only for an asset or service.",
        inputSchema: object({ query: { type: "string", minLength: 1, maxLength: 80 } }),
        outputSchema: object({ services: { type: "array", maxItems: 8, items: object({ url: string, title: string }) } }),
        execute(input) {
          if (!exact(input, ["query"]) || typeof input.query !== "string" || !input.query.trim() || input.query.length > 80) {
            throw new RangeError("Invalid service query");
          }
          return { services: discovery.find(corpus, input.query, true) };
        }
      }
    ];
    return entries.map(tool => ({ ...tool, annotations: { readOnlyHint: true },
      execute(input, options) {
        options?.signal?.throwIfAborted();
        return tool.execute(input);
      }
    }));
  }

  async function register(doc) {
    const context = doc.modelContext;
    if (typeof context?.registerTool !== "function") return false;
    const controller = new AbortController();
    try {
      if (!common) await discovery.loadCatalog(doc);
      for (const tool of tools(discovery.corpus(doc))) {
        await context.registerTool(tool, { signal: controller.signal });
      }
      doc.getElementById("webmcp-status").hidden = false;
      return true;
    } catch {
      controller.abort();
      return false;
    }
  }

  if (common) module.exports = { tools, register };
  else register(document);
})();
