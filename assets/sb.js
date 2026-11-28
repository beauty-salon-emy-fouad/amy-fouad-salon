/* اتصال Supabase — REST مباشرة، من غير أي مكتبة خارجية */
window.SB = (function () {
  var BASE = "https://ibynxqcmpfrmywmilgld.supabase.co";
  var KEY = "sb_publishable_FYdufGiIzWpkI-xMPHTMQw_70KzNUYj";
  var SK = "salonAdminSession";

  function session() {
    try { return JSON.parse(localStorage.getItem(SK) || "null"); } catch (e) { return null; }
  }
  function setSession(s) {
    try { s ? localStorage.setItem(SK, JSON.stringify(s)) : localStorage.removeItem(SK); } catch (e) {}
  }
  function headers(auth, extra) {
    var h = { apikey: KEY, Authorization: "Bearer " + (auth || KEY) };
    if (extra) { for (var k in extra) { h[k] = extra[k]; } }
    return h;
  }
  function read(res) {
    return res.text().then(function (t) {
      var body = null;
      try { body = t ? JSON.parse(t) : null; } catch (e) { body = { raw: t }; }
      if (!res.ok) {
        var m = (body && (body.msg || body.message || body.error_description || body.hint)) || ("خطأ " + res.status);
        var err = new Error(m); err.status = res.status; err.body = body; throw err;
      }
      return body;
    });
  }
  function authPost(path, body) {
    return fetch(BASE + "/auth/v1/" + path, {
      method: "POST",
      headers: headers(null, { "Content-Type": "application/json" }),
      body: JSON.stringify(body)
    }).then(read);
  }
  function token() { var s = session(); return s && s.access_token ? s.access_token : null; }
  function user() { var s = session(); return s && s.user ? s.user : null; }

  return {
    url: BASE,
    key: KEY,
    session: session,
    setSession: setSession,
    token: token,
    user: user,
    signIn: function (email, password) {
      return authPost("token?grant_type=password", { email: email, password: password })
        .then(function (d) { setSession(d); return d; });
    },
    sendLink: function (email) {
      var back = location.origin + location.pathname;
      return fetch(BASE + "/auth/v1/otp", {
        method: "POST",
        headers: headers(null, { "Content-Type": "application/json" }),
        body: JSON.stringify({ email: email, create_user: false, email_redirect_to: back, redirect_to: back })
      }).then(read);
    },
    fromHash: function () {
      if (!location.hash || location.hash.indexOf("access_token") < 0) return false;
      var q = {}, h = location.hash.replace(/^#/, "");
      h.split("&").forEach(function (kv) {
        var i = kv.indexOf("="); if (i < 0) return;
        q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
      });
      if (!q.access_token) return false;
      setSession({ access_token: q.access_token, refresh_token: q.refresh_token, expires_in: +q.expires_in || 3600, user: null });
      history.replaceState(null, "", location.pathname + location.search);
      return true;
    },
    fillUser: function () {
      var t = token();
      if (!t) return Promise.resolve(null);
      return fetch(BASE + "/auth/v1/user", { headers: headers(t) })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (u) {
          if (u) { var s = session() || {}; s.user = u; setSession(s); }
          return u;
        });
    },
    verifyCode: function (email, code) {
      return authPost("verify", { type: "email", email: email, token: code })
        .then(function (d) { setSession(d); return d; });
    },
    refresh: function () {
      var s = session();
      if (!s || !s.refresh_token) return Promise.reject(new Error("مفيش جلسة"));
      return authPost("token?grant_type=refresh_token", { refresh_token: s.refresh_token })
        .then(function (d) { setSession(d); return d; });
    },
    signOut: function () {
      var t = token();
      setSession(null);
      if (!t) return Promise.resolve();
      return fetch(BASE + "/auth/v1/logout", { method: "POST", headers: headers(t) }).catch(function () {});
    },
    role: function () {
      var t = token(), u = user();
      if (!t || !u) return Promise.resolve(null);
      return fetch(BASE + "/rest/v1/admins?select=role,email&user_id=eq." + u.id, { headers: headers(t) })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    },
    admins: function () {
      return fetch(BASE + "/rest/v1/admins?select=email,role&order=role", { headers: headers(token()) }).then(read);
    },
    content: function () {
      return fetch(BASE + "/rest/v1/site_content?id=eq.1&select=data,updated_at", { headers: headers(null), cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    },
    saveContent: function (data) {
      var u = user();
      return fetch(BASE + "/rest/v1/site_content?id=eq.1", {
        method: "PATCH",
        headers: headers(token(), { "Content-Type": "application/json", Prefer: "return=representation" }),
        body: JSON.stringify({ data: data, updated_by: u ? u.id : null })
      }).then(read);
    },
    upload: function (blob, name, type) {
      return fetch(BASE + "/storage/v1/object/photos/" + name, {
        method: "POST",
        headers: headers(token(), {
          "Content-Type": type || blob.type || "application/octet-stream",
          "x-upsert": "true",
          "cache-control": "31536000"
        }),
        body: blob
      }).then(read).then(function () {
        return BASE + "/storage/v1/object/public/photos/" + name;
      });
    }
  };
})();
