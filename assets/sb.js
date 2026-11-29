/* اتصال Supabase — REST مباشرة، من غير أي مكتبة خارجية */
window.SB = (function () {
  var BASE = "https://ibynxqcmpfrmywmilgld.supabase.co";
  var KEY = "sb_publishable_FYdufGiIzWpkI-xMPHTMQw_70KzNUYj";
  var SK = "salonAdminSession";

  function session() {
    try { return JSON.parse(localStorage.getItem(SK) || "null"); } catch (e) { return null; }
  }
  function setSession(s) {
    try {
      if (s) {
        if (s.expires_in && !s.expires_at) { s.expires_at = Date.now() + (+s.expires_in) * 1000; }
        localStorage.setItem(SK, JSON.stringify(s));
      } else {
        localStorage.removeItem(SK);
      }
    } catch (e) {}
  }
  function merge(d) {
    var n = session() || {};
    for (var k in d) { n[k] = d[k]; }
    n.expires_at = Date.now() + (+d.expires_in || 3600) * 1000;
    setSession(n);
    return n;
  }
  var refreshing = null;
  function ensure() {
    var s = session();
    if (!s || !s.access_token) { return Promise.reject(new Error("مفيش جلسة")); }
    if (!s.expires_at || s.expires_at - 120000 > Date.now()) { return Promise.resolve(s.access_token); }
    if (refreshing) { return refreshing; }
    refreshing = authPost("token?grant_type=refresh_token", { refresh_token: s.refresh_token })
      .then(function (d) { var n = merge(d); refreshing = null; return n.access_token; })
      .catch(function (e) { refreshing = null; setSession(null); throw e; });
    return refreshing;
  }
  function authed(url, opts) {
    opts = opts || {};
    return ensure().then(function (t) {
      var o = { method: opts.method || "GET", headers: headers(t, opts.headers), body: opts.body, cache: opts.cache };
      return fetch(url, o).then(function (res) {
        if (res.status !== 401) { return res; }
        var s = session();
        if (!s || !s.refresh_token) { return res; }
        return authPost("token?grant_type=refresh_token", { refresh_token: s.refresh_token })
          .then(function (d) {
            var n = merge(d);
            o.headers = headers(n.access_token, opts.headers);
            return fetch(url, o);
          })
          .catch(function () { return res; });
      });
    });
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
        body: JSON.stringify({ email: email, create_user: true, email_redirect_to: back, redirect_to: back })
      }).then(read);
    },
    ensure: ensure,
    hashParams: function () {
      var q = {}, h = (location.hash || "") + "&" + (location.search || "");
      h.replace(/^[#?]/, "").split("&").forEach(function (kv) {
        var i = kv.indexOf("="); if (i < 0) return;
        q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
      });
      return q;
    },
    fromHash: function () {
      var q = this.hashParams();
      if (!q.access_token) return false;
      setSession({ access_token: q.access_token, refresh_token: q.refresh_token, expires_in: +q.expires_in || 3600, user: null });
      history.replaceState(null, "", location.pathname + location.search);
      return true;
    },
    hashError: function () {
      var q = this.hashParams();
      if (!q.error) return "";
      return "اللينك ده مش صالح أو اتستخدم قبل كده. سجّلي دخول بالإيميل والباسورد، أو اطلبي لينك جديد.";
    },
    fillUser: function () {
      if (!token()) return Promise.resolve(null);
      return authed(BASE + "/auth/v1/user")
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
      var u = user();
      if (!token() || !u) return Promise.resolve(null);
      return authed(BASE + "/rest/v1/admins?select=role,email&user_id=eq." + u.id)
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    },
    addModerator: function (email) {
      return authed(BASE + "/rest/v1/rpc/add_moderator", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ p_email: email }) }).then(read);
    },
    removeModerator: function (email) {
      return authed(BASE + "/rest/v1/rpc/remove_moderator", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ p_email: email }) }).then(read);
    },
    pending: function () {
      return authed(BASE + "/rest/v1/pending_admins?select=email&order=created_at").then(read);
    },
    claim: function () {
      return authed(BASE + "/rest/v1/rpc/claim_admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(read);
    },
    track: function (row) {
      try {
        fetch(BASE + "/rest/v1/events", { method: "POST", keepalive: true,
          headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).catch(function () {});
      } catch (e) {}
    },
    stats: function (days) {
      return authed(BASE + "/rest/v1/rpc/stats_summary", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ days: days || 30 }) }).then(read);
    },
    admins: function () {
      return authed(BASE + "/rest/v1/admins?select=email,role&order=role").then(read);
    },
    content: function () {
      return fetch(BASE + "/rest/v1/site_content?id=eq.1&select=data,updated_at", { headers: headers(null), cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    },
    saveContent: function (data) {
      var u = user();
      return authed(BASE + "/rest/v1/site_content?id=eq.1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({ data: data, updated_by: u ? u.id : null })
      }).then(read);
    },
    setPassword: function (pw) {
      return authed(BASE + "/auth/v1/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw })
      }).then(read);
    },
    setupProfile: function (name, pw) {
      return authed(BASE + "/auth/v1/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw, data: { display_name: name, pw_set: true } })
      }).then(read).then(function (u) { var x = session() || {}; x.user = u; setSession(x); return u; });
    },
    upload: function (blob, name, type) {
      return authed(BASE + "/storage/v1/object/photos/" + name, {
        method: "POST",
        headers: {
          "Content-Type": type || blob.type || "application/octet-stream",
          "x-upsert": "true",
          "cache-control": "31536000"
        },
        body: blob
      }).then(read).then(function () {
        return BASE + "/storage/v1/object/public/photos/" + name;
      });
    }
  };
})();
