// Kie AI task and provider plugin.
// API reference: https://docs.kie.ai
//
// Media models (video, image, audio, moderation) share one job API: create with
// POST /api/v1/jobs/createTask and poll GET /api/v1/jobs/recordInfo. Chat models
// answer synchronously, each family on its own path, so they are served through
// meta.relay with the host converters.

const CREATE_TASK_PATH = "/api/v1/jobs/createTask";
const RECORD_INFO_PATH = "/api/v1/jobs/recordInfo";

const CLAUDE_MODELS = [
  "claude-fable-5", "claude-haiku-4-5", "claude-haiku-5-5", "claude-opus-4-5", "claude-opus-4-6",
  "claude-opus-4-7", "claude-opus-4-8", "claude-opus-5", "claude-opus-5-5", "claude-sonnet-4-5",
  "claude-sonnet-4-6", "claude-sonnet-5", "claude-sonnet-5-5"
];

const CODEX_MODELS = [
  "gpt-5-5", "gpt-5-6-luna", "gpt-5-6-sol", "gpt-5-6-terra", "gpt-6-1-sol", "gpt-6-1-terra", "gpt-6-2-astra",
  "gpt-6-2-sol", "gpt-6-astra"
];

const GROK_MODELS = [
  "grok-4-5", "grok-4-6", "grok-4-7"
];

const OPENAI_RESPONSES_MODELS = [
  "deepseek-v4-1-flash", "kimi-k3", "kimi-k3-1-pro"
];

const GEMINI_NATIVE_MODELS = [
  "gemini-3-6-flash", "gemini-3-8-flash", "gemini-3.1-pro", "gemini-4-argon", "gemini-4-carbon",
  "gemini-4-hydrogen", "gemini-4-neon"
];

const OPENAI_CHAT_MODELS = [
  "gemini-3-6-flash-openai", "gemini-3-8-flash-openai", "gemini-3-pro", "gemini-4-argon-openai",
  "gemini-4-carbon-openai", "gemini-4-hydrogen-openai", "gemini-4-neon-openai", "gpt-5-2"
];

const VIDEO_MODELS = [
  "bytedance/seedance-2", "bytedance/seedance-2-5", "bytedance/seedance-2-5-draft", "bytedance/seedance-2-5-flash",
  "bytedance/seedance-2-fast", "bytedance/seedance-2-mini", "bytedance/v1-lite-image-to-video",
  "bytedance/v1-lite-text-to-video", "bytedance/v1-pro-fast-image-to-video", "bytedance/v1-pro-image-to-video",
  "bytedance/v1-pro-text-to-video", "grok-imagine-video-1-5-preview", "grok-imagine/extend",
  "grok-imagine/image-to-video", "grok-imagine/text-to-video", "hailuo/02-image-to-video-pro",
  "hailuo/02-image-to-video-standard", "hailuo/02-text-to-video-pro", "hailuo/02-text-to-video-standard",
  "hailuo/2-3-image-to-video-pro", "hailuo/2-3-image-to-video-standard", "happyhorse-1-1/image-to-video",
  "happyhorse-1-1/reference-to-video", "happyhorse-1-1/text-to-video", "happyhorse/image-to-video",
  "happyhorse/reference-to-video", "happyhorse/text-to-video", "happyhorse/video-edit", "infinitalk/from-audio",
  "kling-2.6/image-to-video", "kling-2.6/motion-control", "kling-2.6/text-to-video",
  "kling-3.0-omni/image-to-video", "kling-3.0-omni/reference-to-video", "kling-3.0-omni/text-to-video",
  "kling-3.0-omni/transformation", "kling-3.0/motion-control", "kling-3.0/video",
  "kling-4.0/flash-keyframe-to-video", "kling-4.0/flash-reference-to-video", "kling-4.0/keyframe-to-video",
  "kling-4.0/reference-to-video", "kling/ai-avatar-pro", "kling/ai-avatar-standard", "kling/v2-1-pro",
  "kling/v2-1-standard", "kling/v2-5-turbo-image-to-video-pro", "kling/v2-5-turbo-text-to-video-pro",
  "kling/v3-turbo-image-to-video", "kling/v3-turbo-text-to-video", "ltx/2-5-fast-audio-to-video",
  "ltx/2-5-fast-image-to-video", "ltx/2-5-fast-text-to-video", "ltx/2-5-pro-image-to-video",
  "ltx/2-5-pro-text-to-video", "minimax-h3/image-to-video", "minimax-h3/reference-to-video",
  "minimax-h3/text-to-video", "omnihuman-1-5", "omnihuman-2-0", "pixverse-v6-max/image-to-video",
  "pixverse-v6-max/text-to-video", "pixverse-v6/extend", "pixverse-v6/image-to-video",
  "pixverse-v6/reference-to-video", "pixverse-v6/text-to-video", "pixverse-v6/transition", "topaz/video-upscale",
  "v3-api", "veo-3-1", "veo/extend", "veo/get-1080p-video", "veo/get-4k-video", "video/upscale",
  "vidu-q4/image-to-video", "vidu-q4/reference-to-video", "volcengine/video-to-video-lip-sync",
  "wan/2-2-a14b-image-to-video-turbo", "wan/2-2-a14b-speech-to-video-turbo", "wan/2-2-a14b-text-to-video-turbo",
  "wan/2-2-animate-move", "wan/2-2-animate-replace", "wan/2-5-image-to-video", "wan/2-5-text-to-video",
  "wan/2-6-flash-image-to-video", "wan/2-6-flash-video-to-video", "wan/2-6-image-to-video",
  "wan/2-6-text-to-video", "wan/2-6-video-to-video", "wan/2-7-image-to-video", "wan/2-7-r2v",
  "wan/2-7-text-to-video", "wan/2-7-videoedit", "wan/3-0-video", "wan/3-0-video-prime"
];

const IMAGE_MODELS = [
  "4o-image-api", "bytedance/seedream", "bytedance/seedream-v4-edit", "bytedance/seedream-v4-text-to-image",
  "flux-2/flex-image-to-image", "flux-2/flex-text-to-image", "flux-2/pro-image-to-image",
  "flux-2/pro-text-to-image", "flux-3/klein-edit-image", "flux-3/klein-text-to-image", "flux1-kontext",
  "google/imagen4", "google/imagen4-fast", "google/imagen4-ultra", "google/nano-banana", "google/nano-banana-edit",
  "gpt-image-2-5-flare-image-to-image", "gpt-image-2-5-flare-text-to-image",
  "gpt-image-2-5-sunburst-image-to-image", "gpt-image-2-5-sunburst-text-to-image",
  "gpt-image-2-6/economy-image-to-image", "gpt-image-2-6/economy-text-to-image",
  "gpt-image-2-6/flare-image-to-image", "gpt-image-2-6/flare-text-to-image",
  "gpt-image-2-6/sunburst-image-to-image", "gpt-image-2-6/sunburst-text-to-image", "gpt-image-2-image-to-image",
  "gpt-image-2-text-to-image", "gpt-image/1.5-image-to-image", "gpt-image/1.5-text-to-image",
  "grok-imagine-image-2-0/image-edit", "grok-imagine-image-2-0/segment-edit", "grok-imagine-image-2-0/segment-map",
  "grok-imagine-image-2-0/text-to-image", "grok-imagine/image-to-image", "grok-imagine/text-to-image",
  "grok-imagine/upscale", "ideogram/character", "ideogram/character-edit", "ideogram/character-remix",
  "ideogram/v3-edit", "ideogram/v3-remix", "ideogram/v3-text-to-image", "kie/image-upscale", "kling-4-0/image",
  "kling-4-0/long-image", "minimax-h3/image-edit", "minimax-h3/text-to-image", "nano-banana-2", "nano-banana-2-1",
  "nano-banana-2-lite", "nano-banana-pro", "omnihuman-1-5/human-identification", "omnihuman-1-5/subject-detection",
  "qwen/image-edit", "qwen/image-to-image", "qwen/text-to-image", "qwen2-1/image-to-image",
  "qwen2-1/text-to-image", "qwen2/image-edit", "qwen2/text-to-image", "qwen3/image-to-image",
  "qwen3/pro-image-to-image", "qwen3/pro-text-to-image", "qwen3/text-to-image", "recraft/crisp-upscale",
  "recraft/remove-background", "seedream/4.5-edit", "seedream/4.5-text-to-image", "seedream/5-5-image-to-image",
  "seedream/5-5-layer-decomposition", "seedream/5-5-text-to-image", "seedream/5-flash-image-to-image",
  "seedream/5-flash-layer-decomposition", "seedream/5-flash-text-to-image", "seedream/5-lite-image-to-image",
  "seedream/5-lite-text-to-image", "seedream/5-pro-image-to-image", "seedream/5-pro-layer-decomposition",
  "seedream/5-pro-text-to-image", "topaz/image-upscale", "wan/2-7-image", "wan/2-7-image-pro", "z-image"
];

const AUDIO_MODELS = [
  "elevenlabs/text-to-dialogue-v3", "elevenlabs/text-to-speech-multilingual-v2",
  "elevenlabs/text-to-speech-turbo-2-5", "google/gemini-2-5-pro-tts", "google/gemini-3-1-flash-tts",
  "google/gemini-3-8-flash-lite-tts", "google/gemini-3-8-flash-tts", "nvidia/nemotron-3-5-transcribe"
];

const CHAT_MODELS = [].concat(
  CLAUDE_MODELS,
  CODEX_MODELS,
  GROK_MODELS,
  OPENAI_RESPONSES_MODELS,
  GEMINI_NATIVE_MODELS,
  OPENAI_CHAT_MODELS
);

function buildModelSet(list) {
  const set = {};
  for (let i = 0; i < list.length; i++) {
    set[list[i].toLowerCase()] = true;
  }
  return set;
}

const VIDEO_MODEL_SET = buildModelSet(VIDEO_MODELS);
const IMAGE_MODEL_SET = buildModelSet(IMAGE_MODELS);
const AUDIO_MODEL_SET = buildModelSet(AUDIO_MODELS);

// Accepts the requested duration or, when the client leaves it out, the shortest
// clip most video models produce. Task expressions settle on the delivered usage
// afterwards, so a longer upstream clip is billed from extractUsageOnComplete.
const DEFAULT_VIDEO_SECONDS = 5;
const MAX_VIDEO_SECONDS = 3600;
const MAX_IMAGE_COUNT = 128;

export const meta = {
  apiVersion: 1,
  key: "kie",
  name: "Kie AI",
  icon: "text:Kie",
  description: {
    en: "Kie AI media and chat models from one key",
    zh: "一个密钥调用 Kie AI 的媒体与对话模型",
  },
  version: "1.0.0",
  author: { name: "QuantumNous" },
  baseUrl: "https://api.kie.ai",
  keyHint: { en: "API key from the Kie AI console", zh: "Kie AI 控制台的 API Key" },
  auth: "api_key",
  fetchMode: "per_task",
  models: [].concat(
    CLAUDE_MODELS,
    CODEX_MODELS,
    GROK_MODELS,
    OPENAI_RESPONSES_MODELS,
    GEMINI_NATIVE_MODELS,
    OPENAI_CHAT_MODELS,
    VIDEO_MODELS,
    IMAGE_MODELS,
    AUDIO_MODELS
  ),
  routes: [
    { method: "POST", path: CREATE_TASK_PATH, type: "submit", decode: "decodeCreateTask", render: "renderTaskCreated" },
    { method: "GET", path: RECORD_INFO_PATH, type: "query", taskIdParam: "taskId", render: "renderTaskRecord" },
  ],
  protocols: [
    { name: "openai_video", models: VIDEO_MODELS },
    { name: "openai_image", models: IMAGE_MODELS },
  ],
  relay: [
    // Chat models: the client protocol is converted to each family's own shape.
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "/claude/v1/messages",
      converter: "openai_chat_completions_to_anthropic_messages",
      models: CLAUDE_MODELS,
    },
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "/codex/v1/responses",
      converter: "openai_chat_completions_to_openai_responses",
      models: CODEX_MODELS,
    },
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "/grok/v1/responses",
      converter: "openai_chat_completions_to_openai_responses",
      models: GROK_MODELS,
    },
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "/openai/v1/responses",
      converter: "openai_chat_completions_to_openai_responses",
      models: OPENAI_RESPONSES_MODELS,
    },
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "/gemini/v1/models/{model}:generateContent",
      converter: "openai_chat_completions_to_gemini_generate_content",
      models: GEMINI_NATIVE_MODELS,
    },
    // These models already speak OpenAI Chat Completions under their own prefix.
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "/{model}/v1/chat/completions",
      models: OPENAI_CHAT_MODELS,
    },
    // Clients that speak the family's own protocol pass straight through.
    { incoming_path: "/v1/messages", upstream_path: "/claude/v1/messages", models: CLAUDE_MODELS },
    { incoming_path: "/v1/responses", upstream_path: "/codex/v1/responses", models: CODEX_MODELS },
    { incoming_path: "/v1/responses", upstream_path: "/grok/v1/responses", models: GROK_MODELS },
    { incoming_path: "/v1/responses", upstream_path: "/openai/v1/responses", models: OPENAI_RESPONSES_MODELS },
  ],
  usageSchema: {
    seconds: { type: "number", unit: "second", description: { en: "Video generation unit price", zh: "视频生成单价" } },
  },
  usageProfiles: [
    {
      models: CHAT_MODELS,
      schema: {},
    },
    {
      models: VIDEO_MODELS,
      schema: {
        seconds: { type: "number", unit: "second", description: { en: "Video generation unit price", zh: "视频生成单价" } },
      },
    },
    {
      models: IMAGE_MODELS,
      schema: {
        image_count: {
          type: "number",
          unit: "count",
          unitLabel: { en: "image", zh: "张" },
          description: { en: "Image generation unit price", zh: "图片生成单价" },
        },
      },
    },
    {
      models: AUDIO_MODELS,
      schema: {
        audio_count: {
          type: "number",
          unit: "count",
          unitLabel: { en: "clip", zh: "段" },
          description: { en: "Audio generation unit price", zh: "音频生成单价" },
        },
      },
    },
  ],
};

function trimmed(value) {
  return String(value === undefined || value === null ? "" : value).trim();
}

function positive(value) {
  if (typeof value === "boolean" || value === null || value === undefined || value === "") return 0;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function taskKind(model) {
  const name = trimmed(model).toLowerCase();
  if (!name) return "";
  if (VIDEO_MODEL_SET[name]) return "video";
  if (IMAGE_MODEL_SET[name]) return "image";
  if (AUDIO_MODEL_SET[name]) return "audio";
  return "";
}

// authHeader holds the channel key as it stands, already prefixed only when the
// upstream is another New API gateway.
function authorization(ctx) {
  const header = trimmed(ctx.authHeader);
  if (!header) return "Bearer " + trimmed(ctx.apiKey);
  return /^bearer\s+/i.test(header) ? header : "Bearer " + header;
}

function jsonBody(ctx) {
  if (!ctx.body || ctx.body.kind !== "json") throw new Error("JSON body required");
  const body = ctx.body.value;
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("request body must be an object");
  return body;
}

function requestFields(ctx) {
  if (ctx.body && ctx.body.kind === "json") {
    const body = ctx.body.value;
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("request body must be an object");
    return body;
  }
  if (ctx.body && ctx.body.kind === "multipart") {
    const req = {};
    const fields = ctx.body.fields || {};
    for (const name of Object.keys(fields)) {
      if (fields[name].length > 1) throw new Error(name + " must be provided once");
      req[name] = fields[name][0];
    }
    return req;
  }
  throw new Error("JSON or multipart body required");
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function toAspectRatio(size) {
  const s = trimmed(size);
  if (!s) return "";
  if (/^\d+:\d+$/.test(s)) return s;
  const match = /^(\d+)\s*[xX*]\s*(\d+)$/.exec(s);
  if (!match) return s;
  const w = Number(match[1]);
  const h = Number(match[2]);
  if (!w || !h) return "";
  const d = gcd(w, h);
  return String(w / d) + ":" + String(h / d);
}

function stripCallbackFields(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return;
  for (const key of Object.keys(obj)) {
    const normalized = key.replace(/[^a-z]/gi, "").toLowerCase();
    if (normalized === "callbackurl") {
      delete obj[key];
    }
  }
}

function taskInput(body) {
  const input = body && typeof body === "object" && !Array.isArray(body) ? body.input : null;
  return input && typeof input === "object" && !Array.isArray(input) ? input : {};
}

// The persisted record is the whole recordInfo envelope, which may also arrive
// unwrapped when a client re-queries a stored task.
function recordOf(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  const inner = data.data;
  return inner && typeof inner === "object" && !Array.isArray(inner) ? inner : data;
}

function resultUrls(record) {
  let parsed = record && record.resultJson;
  if (typeof parsed === "string" && trimmed(parsed)) {
    try {
      parsed = JSON.parse(parsed);
    } catch (e) {
      parsed = null;
    }
  }
  const urls = parsed && typeof parsed === "object" && Array.isArray(parsed.resultUrls) ? parsed.resultUrls : [];
  return urls
    .map(function (url) {
      return trimmed(url);
    })
    .filter(function (url) {
      return /^https?:\/\/[^/\s]+/i.test(url);
    });
}

const POLL_STATUS = {
  waiting: "QUEUED",
  queuing: "QUEUED",
  generating: "IN_PROGRESS",
  success: "SUCCESS",
  fail: "FAILURE",
};

const HOST_TO_KIE_STATE = {
  NOT_START: "waiting",
  SUBMITTED: "waiting",
  QUEUED: "queuing",
  IN_PROGRESS: "generating",
  SUCCESS: "success",
  FAILURE: "fail",
};

export const native = {
  decodeCreateTask(ctx) {
    const body = jsonBody(ctx);
    const model = trimmed(body.model);
    if (!model) throw new Error("model is required");
    const input = body.input;
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("input is required");
    return { kind: "submit", model: model, action: taskKind(model), requestBody: body };
  },
  renderTaskCreated(ctx, task) {
    return { code: 200, msg: "success", data: { taskId: task.task_id } };
  },
  renderTaskRecord(ctx, task) {
    const record = recordOf(task.data);
    const hostState = HOST_TO_KIE_STATE[trimmed(task.status).toUpperCase()] || "waiting";
    if (Object.keys(record).length === 0) {
      return { code: 200, msg: "success", data: { taskId: task.task_id, state: hostState } };
    }
    const out = Object.assign({}, record);
    if (!trimmed(out.state) || (hostState === "fail" && trimmed(out.state).toLowerCase() !== "fail")) {
      out.state = hostState;
    }
    return { code: 200, msg: "success", data: out };
  },
  error(ctx, error) {
    return { code: (error && error.httpStatus) || 400, msg: error.message };
  },
};

export function buildSubmitRequest(ctx) {
  const body = Object.assign({}, ctx.requestBody || {});
  body.model = trimmed(ctx.upstreamModel || ctx.model);
  // The gateway polls recordInfo itself; a client callback would bypass polling,
  // settlement and the artifact addresses.
  stripCallbackFields(body);
  if (body.input && typeof body.input === "object" && !Array.isArray(body.input)) {
    body.input = Object.assign({}, body.input);
    stripCallbackFields(body.input);
    // Clamp billing multipliers so the upstream request never exceeds the
    // pre-billing caps enforced in extractUsage.
    for (const key of ["n", "num_images"]) {
      const val = positive(body.input[key]);
      if (val > MAX_IMAGE_COUNT) body.input[key] = MAX_IMAGE_COUNT;
    }
    for (const key of ["duration", "seconds", "video_length"]) {
      const val = positive(body.input[key]);
      if (val > MAX_VIDEO_SECONDS) body.input[key] = MAX_VIDEO_SECONDS;
    }
  }
  return {
    url: ctx.baseUrl + CREATE_TASK_PATH,
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authorization(ctx) },
    body: body,
    // A channel model mapping may point at an id this plugin does not list, so
    // check both client-facing and upstream model names.
    action: taskKind(ctx.model) || taskKind(body.model) || "video",
  };
}

export function parseSubmitResponse(ctx, response) {
  const body = response ? response.body : null;
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("empty response from Kie AI");
  if (Number(body.code) !== 200) throw new Error(trimmed(body.msg) || "Kie AI rejected the task");
  const taskId = trimmed(body.data && body.data.taskId);
  if (!taskId) throw new Error("task id is missing");
  return { taskId: taskId, taskData: body };
}

export function buildQueryRequest(ctx) {
  return {
    url: ctx.baseUrl + RECORD_INFO_PATH + "?taskId=" + encodeURIComponent(ctx.taskId),
    method: "GET",
    headers: { Authorization: authorization(ctx) },
  };
}

export function parseTaskResult(ctx, body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { status: "UNKNOWN" };
  const code = Number(body.code);
  if (code !== 200) {
    // Kie AI answers with HTTP 200 and an error code in the body.
    if (code === 422) return { status: "FAILURE", reason: trimmed(body.msg) || "task not found" };
    return { status: "UNKNOWN" };
  }
  const record = recordOf(body);
  const status = POLL_STATUS[trimmed(record.state).toLowerCase()];
  if (!status) return { status: "UNKNOWN" };
  const result = { taskId: ctx.taskId, status: status, progress: "", reason: "", data: body };
  const rawProgress = record.progress;
  if (rawProgress !== null && rawProgress !== undefined && trimmed(rawProgress) !== "") {
    const progress = Number(rawProgress);
    if (Number.isFinite(progress) && progress >= 0 && progress <= 100) {
      result.progress = String(Math.round(progress)) + "%";
    }
  }
  if (status === "SUCCESS") {
    if (!result.progress) result.progress = "100%";
    result.url = resultUrls(record)[0] || "";
  }
  if (status === "FAILURE") result.reason = trimmed(record.failMsg) || trimmed(record.failCode) || "task failed";
  return result;
}

export function extractUsage(ctx) {
  if (ctx.usagePurpose === "billing_ratios") return null;
  const kind = taskKind(ctx.upstreamModel) || taskKind(ctx.model);
  const input = taskInput(ctx.requestBody);
  if (kind === "image") {
    const n = Math.floor(positive(input.n) || positive(input.num_images) || 1);
    return { image_count: Math.min(Math.max(n, 1), MAX_IMAGE_COUNT) };
  }
  if (kind === "audio") return { audio_count: 1 };
  const rawSeconds = positive(input.duration) || positive(input.seconds) || positive(input.video_length) || DEFAULT_VIDEO_SECONDS;
  return { seconds: Math.min(rawSeconds, MAX_VIDEO_SECONDS) };
}

export function extractUsageOnComplete(task, result, data) {
  if (!result || result.status !== "SUCCESS") return null;
  const kind = taskKind(task.upstreamModel) || taskKind(task.model) || trimmed(task.action);
  const record = recordOf(data);
  if (kind === "image") {
    const count = resultUrls(record).length;
    return { image_count: Math.min(count > 0 ? count : 1, MAX_IMAGE_COUNT) };
  }
  if (kind === "audio") return { audio_count: 1 };
  const seconds = positive(record.seconds) || positive(record.duration);
  return seconds ? { seconds: Math.min(seconds, MAX_VIDEO_SECONDS) } : null;
}

function artifactType(kind) {
  return kind === "audio" ? "audio" : kind === "image" ? "image" : "video";
}

export function listArtifacts(task) {
  if (task.status !== "SUCCESS") return [];
  const record = recordOf(task.data);
  const kind = artifactType(trimmed(task.action) || taskKind(record.model));
  return resultUrls(record).map(function (url, index) {
    return { key: "result-" + index, type: kind };
  });
}

export function buildContentRequest(ctx) {
  const match = /^result-(\d+)$/.exec(trimmed(ctx.artifactKey));
  const index = match ? Number(match[1]) : -1;
  const url = index >= 0 ? resultUrls(recordOf(ctx.data))[index] : "";
  if (!url) throw new Error("artifact_not_found");
  return { url: url, method: ctx.clientRequest.method, credentialless: true };
}

export const protocols = {
  openai_video: {
    decodeRequest(ctx) {
      const body = requestFields(ctx);
      const model = trimmed(ctx.model);
      const prompt = trimmed(body.prompt);
      if (!prompt) throw new Error("prompt is required");
      const input = { prompt: prompt };
      const seconds = positive(body.seconds) || positive(body.duration);
      if (seconds) input.duration = Math.min(seconds, MAX_VIDEO_SECONDS);
      const aspectRatio = toAspectRatio(body.size);
      if (aspectRatio) input.aspect_ratio = aspectRatio;
      return { kind: "submit", model: model, action: "video", requestBody: { model: model, input: input } };
    },
    render(ctx, task) {
      return { data: task.data === undefined ? null : recordOf(task.data) };
    },
  },
  openai_image: {
    decodeRequest(ctx) {
      const body = requestFields(ctx);
      if (body.stream !== undefined && body.stream !== false && body.stream !== "false") {
        throw new Error("stream is not supported for Kie AI image models");
      }
      if (body.response_format !== undefined && body.response_format !== "url") {
        throw new Error("only response_format=url is supported for Kie AI image models");
      }
      const model = trimmed(ctx.model);
      const prompt = trimmed(body.prompt);
      if (!prompt) throw new Error("prompt is required");
      const input = { prompt: prompt };
      if (trimmed(body.size)) input.size = trimmed(body.size);
      const count = Math.floor(positive(body.n));
      if (count > 0) input.n = Math.min(count, MAX_IMAGE_COUNT);
      return { kind: "submit", model: model, action: "image", requestBody: { model: model, input: input } };
    },
    render(ctx, task) {
      const urls = resultUrls(recordOf(task.data));
      if (urls.length === 0) throw new Error("no image was generated");
      return {
        data: urls.map(function (url) {
          return { url: url };
        }),
      };
    },
  },
};
