// EverAI TTS: gửi yêu cầu -> hỏi lại đến khi xong -> tải mp3 -> trả về base64.
// Tài liệu: https://help.everai.vn/api-docs/text-to-speech
//
// Mỗi yêu cầu gửi lên EverAI tối đa CHUNK_LIMIT ký tự. Nếu vBook đưa vào đoạn dài hơn,
// script tự cắt theo câu, đọc từng phần rồi ghép các file mp3 lại.

var BASE = "https://www.everai.vn/api/v1/tts";
var MAX_WAIT_MS = 90000;
var CHUNK_LIMIT = 1000;

function readSetting(key) {
  var v = "";
  try {
    if (key === "api_key" && typeof api_key !== "undefined") v = api_key || "";
    if (key === "model_id" && typeof model_id !== "undefined") v = model_id || "";
  } catch (e) {}
  return ("" + v).trim();
}

function parseJson(res) {
  try {
    return res.json();
  } catch (e) {
    return null;
  }
}

function describeError(j, res, len) {
  var msg;
  if (j && (j.error_message || j.error_code)) {
    msg = "EverAI: " + (j.error_message || "") + (j.error_code ? " (mã " + j.error_code + ")" : "");
  } else {
    msg = "EverAI trả về HTTP " + (res ? res.status : "?");
  }
  var credit = (j && j.error_code == 402) || (res && res.status === 402);
  if (credit) {
    msg += " Gợi ý: giọng cao cấp có thể cần credit trả phí, thử giọng Echo, Nova hoặc Onyx.";
  }
  if (len) msg += " [đã gửi " + len + " ký tự]";
  return msg;
}

// Cắt text thành các phần <= limit ký tự, ưu tiên cắt ở cuối câu, rồi dấu phẩy/khoảng trắng.
function splitForApi(text, limit) {
  var parts = [];
  var rest = text;
  var ends = ".!?;…。！？；\n";
  var softs = ",，、: \t";
  while (rest.length > limit) {
    var cut = -1;
    var floor = Math.floor(limit * 0.5);
    var i;
    for (i = limit; i > floor && cut < 0; i--) {
      if (ends.indexOf(rest.charAt(i - 1)) >= 0) cut = i;
    }
    for (i = limit; i > floor && cut < 0; i--) {
      if (softs.indexOf(rest.charAt(i - 1)) >= 0) cut = i;
    }
    if (cut < 0) cut = limit;
    var piece = rest.substring(0, cut).trim();
    if (piece) parts.push(piece);
    rest = rest.substring(cut);
  }
  rest = rest.trim();
  if (rest) parts.push(rest);
  return parts;
}

var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function b64ToBytes(s) {
  var out = [];
  var buf = 0;
  var bits = 0;
  for (var i = 0; i < s.length; i++) {
    var idx = B64.indexOf(s.charAt(i));
    if (idx < 0) continue; // bỏ "=" và ký tự lạ
    buf = (buf << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >> bits) & 255);
      buf = buf & ((1 << bits) - 1);
    }
  }
  return out;
}

function bytesToB64(bytes) {
  var out = [];
  var i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    var n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out.push(B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + B64.charAt((n >> 6) & 63) + B64.charAt(n & 63));
  }
  var left = bytes.length - i;
  if (left === 1) {
    var a = bytes[i] << 16;
    out.push(B64.charAt((a >> 18) & 63) + B64.charAt((a >> 12) & 63) + "==");
  } else if (left === 2) {
    var b = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out.push(B64.charAt((b >> 18) & 63) + B64.charAt((b >> 12) & 63) + B64.charAt((b >> 6) & 63) + "=");
  }
  return out.join("");
}

// Ghép nhiều file base64 thành một. Nối chuỗi trực tiếp khi không có phần đệm "=" ở giữa.
function concatBase64(list) {
  var needRepack = false;
  for (var i = 0; i < list.length - 1; i++) {
    if (list[i].charAt(list[i].length - 1) === "=") needRepack = true;
  }
  if (!needRepack) return list.join("");
  var all = [];
  for (var j = 0; j < list.length; j++) {
    var bytes = b64ToBytes(list[j]);
    for (var k = 0; k < bytes.length; k++) all.push(bytes[k]);
  }
  return bytesToB64(all);
}

// Đọc một đoạn ngắn. Trả về {ok:true, data} hoặc {ok:false, error}.
function synthesize(text, voiceId, key) {
  var auth = { Authorization: "Bearer " + key };
  var headers = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
  var len = text.length;

  var body = {
    response_type: "indirect",
    input_text: text,
    voice_code: voiceId,
    audio_type: "mp3"
  };
  var model = readSetting("model_id");
  if (model) body.model_id = model;

  // 1) Gửi yêu cầu
  var res = fetch(BASE, { method: "POST", headers: headers, body: JSON.stringify(body) });
  var j = parseJson(res);
  // Model không hợp lệ với giọng này -> thử lại không gửi model_id (dùng mặc định của EverAI)
  if (body.model_id && (!res.ok || !j || j.status !== 1) && j && /model/i.test("" + j.error_message)) {
    delete body.model_id;
    res = fetch(BASE, { method: "POST", headers: headers, body: JSON.stringify(body) });
    j = parseJson(res);
  }
  if (!res.ok || !j || j.status !== 1 || !j.result || !j.result.request_id) {
    return { ok: false, error: describeError(j, res, len) };
  }
  var id = j.result.request_id;

  // 2) Hỏi lại đến khi xong
  var waited = 0;
  var delay = 500;
  var link = "";
  while (waited < MAX_WAIT_MS) {
    sleep(delay);
    waited += delay;
    if (delay < 1500) delay += 250;

    var pr = fetch(BASE + "/" + id, { method: "GET", headers: auth });
    var pj = parseJson(pr);
    if (!pr.ok || !pj) {
      if (pr.status === 401 || pr.status === 403) return { ok: false, error: describeError(pj, pr, len) };
      continue; // lỗi mạng thoáng qua
    }
    if (pj.status === 0) return { ok: false, error: describeError(pj, pr, len) };

    var r = pj.result || {};
    var st = ("" + (r.status || "")).toLowerCase();
    if (st === "failed" || st === "failure" || st === "error") {
      return { ok: false, error: "EverAI tạo audio thất bại. [đã gửi " + len + " ký tự]" };
    }
    if (r.audio_expired === true) return { ok: false, error: "Audio EverAI đã hết hạn lưu." };
    if ((st === "done" || st === "success" || st === "completed") && r.audio_link) {
      link = r.audio_link;
      break;
    }
  }
  if (!link) return { ok: false, error: "Hết thời gian chờ EverAI (" + MAX_WAIT_MS / 1000 + " giây)." };

  // 3) Tải mp3
  var audio = fetch(link, { method: "GET" });
  if (!audio.ok && (audio.status === 401 || audio.status === 403)) {
    audio = fetch(link, { method: "GET", headers: auth });
  }
  if (!audio.ok) return { ok: false, error: "Không tải được file audio (HTTP " + audio.status + ")." };
  var b64 = audio.base64();
  if (!b64) return { ok: false, error: "File audio rỗng." };
  return { ok: true, data: b64 };
}

function execute(text, voiceId) {
  var key = readSetting("api_key");
  if (!key) return Response.error("Chưa nhập API key EverAI trong cài đặt extension.");
  text = ("" + (text || "")).trim();
  if (!text) return Response.success("");
  if (!voiceId) return Response.error("Chưa chọn giọng đọc.");

  var parts = splitForApi(text, CHUNK_LIMIT);
  var clips = [];
  for (var i = 0; i < parts.length; i++) {
    var r = synthesize(parts[i], voiceId, key);
    if (!r.ok) {
      return Response.error(parts.length > 1 ? "Phần " + (i + 1) + "/" + parts.length + ": " + r.error : r.error);
    }
    clips.push(r.data);
  }
  return Response.success(clips.length === 1 ? clips[0] : concatBase64(clips));
}
