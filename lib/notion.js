export const DATA_SOURCES = {
  FIN_DIVISI: "43d00d72-2fd2-81f8-979f-000b023842b4",
  FIN_MONTHLY: "43e00d72-2fd2-81a2-a9d7-000b1452155d",
  FIN_BUDGETS: "43d00d72-2fd2-81e0-b25d-000b96b7eba1",
  FIN_TRANSACTIONS: "43d00d72-2fd2-818b-949a-000b665a1a29",
  DATA_PROJECT: "41100d72-2fd2-808b-86e2-000bbb2bcee5",
  DATA_PRODUCT: "41100d72-2fd2-808b-be91-000beb21d183",
  TASK: "41900d72-2fd2-804d-bad6-000bf9fc865d",
  TIMELINE: "43e00d72-2fd2-81ac-aac7-000b71111ab6",
  CONTENT_PIPELINE: "41100d72-2fd2-8046-b7d3-000b5e9c0372",
  CREATIVE_LOG: "41200d72-2fd2-80f3-b254-000b7cb07cd7",
  TECH_ROADMAP: "43e00d72-2fd2-81d2-b230-000bd3223f10",
  INFRA_COST: "43e00d72-2fd2-8141-80c6-000b63e43e75",
  STRATEGIC_TARGETS: "43e00d72-2fd2-81b1-93ba-000bd3a5c446",
  RISK_REGISTER: "43e00d72-2fd2-8158-8c70-000bca55c9e9",
};

function extractValue(prop) {
  if (!prop || !prop.type) return null;
  switch (prop.type) {
    case "title":
      return prop.title.map((t) => t.plain_text).join("");
    case "rich_text":
      return prop.rich_text.map((t) => t.plain_text).join("");
    case "number":
      return prop.number;
    case "select":
      return prop.select ? prop.select.name : null;
    case "status":
      return prop.status ? prop.status.name : null;
    case "multi_select":
      return (prop.multi_select || []).map((o) => o.name);
    case "date":
      return prop.date ? prop.date.start : null;
    case "relation":
      return (prop.relation || []).map((r) => r.id);
    case "rollup": {
      const r = prop.rollup;
      if (!r) return null;
      if (r.type === "number") return r.number;
      if (r.type === "date") return r.date ? r.date.start : null;
      if (r.type === "array") return r.array.map(extractValue);
      return null;
    }
    case "formula": {
      const f = prop.formula;
      if (!f) return null;
      if (f.type === "number") return f.number;
      if (f.type === "string") return f.string;
      if (f.type === "boolean") return f.boolean;
      if (f.type === "date") return f.date ? f.date.start : null;
      return null;
    }
    case "checkbox":
      return prop.checkbox;
    case "url":
      return prop.url;
    case "email":
      return prop.email;
    case "phone_number":
      return prop.phone_number;
    case "created_time":
      return prop.created_time;
    default:
      return null;
  }
}

function mapPage(page) {
  const out = { _pageId: page.id, _created: page.created_time };
  for (const [name, prop] of Object.entries(page.properties || {})) {
    out[name] = extractValue(prop);
  }
  return out;
}

async function queryDataSource(dataSourceId, token) {
  const version = process.env.NOTION_VERSION || "2025-09-03";
  const rows = [];
  let cursor;
  do {
    const res = await fetch(`https://api.notion.com/v1/data_sources/${dataSourceId}/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": version,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
      cache: "no-store",
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Notion ${dataSourceId}: HTTP ${res.status} ${body.slice(0, 160)}`);
    }
    const data = await res.json();
    rows.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return rows.map(mapPage);
}

/**
 * Fetch semua data source dari Notion. Return null jika NOTION_TOKEN belum diatur.
 */
export async function fetchRawData() {
  const token = process.env.NOTION_TOKEN;
  if (!token) return null;

  const entries = Object.entries(DATA_SOURCES);
  const settled = await Promise.allSettled(
    entries.map(async ([key, id]) => [key, await queryDataSource(id, token)])
  );

  const raw = {};
  const errors = [];
  for (const s of settled) {
    if (s.status === "fulfilled") {
      const [key, rows] = s.value;
      raw[key] = rows;
    } else {
      errors.push(s.reason ? s.reason.message : String(s.reason));
    }
  }
  if (errors.length === entries.length) {
    throw new Error(errors[0] || "Gagal mengambil data Notion");
  }

  // Resolve relasi divisi -> nama divisi, supaya chart bisa grouping per nama.
  const divMap = {};
  for (const row of raw.FIN_DIVISI || []) {
    divMap[row._pageId] = row.divisi || row.code || row._pageId;
  }
  const relationKeys = [
    "FIN_TRANSACTIONS",
    "FIN_BUDGETS",
    "TASK",
    "TIMELINE",
    "STRATEGIC_TARGETS",
    "RISK_REGISTER",
  ];
  for (const key of relationKeys) {
    for (const row of raw[key] || []) {
      if (Array.isArray(row.divisi)) {
        row.divisi = row.divisi.map((id) => divMap[id] || id);
      }
    }
  }

  return { raw, errors };
}
